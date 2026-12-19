'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AUTOMATICO_OPCOES,
  CANAL_OPCOES,
  CONFIANCA_OPCOES,
  FOTO_ONDE_OPCOES,
  FREQUENCIA_OPCOES,
  LEMBRETE_OPCOES,
  MEDICAMENTO_OPCOES,
  PAGARIA_OPCOES,
  PAGOU_OPCOES,
  PREPARO_OPCOES,
  QUEM_PAGA_OPCOES,
  SIM_NAO_OPCOES,
  TEMPO_OPCOES,
  VALOR_OPCOES,
} from '@/lib/discovery/campos';
import './discovery.css';

type Draft = {
  perfil: '' | 'tratamento' | 'pos';
  momento: '' | 'inicio' | 'meio' | 'retorno';
  conduzido_por: string;
  termo_aceito: boolean;
  tempo_acompanhamento: string;
  foto_onde: string;
  foto_comparou: string;
  foto_teve_orientacao: string;
  foto_episodio: string;
  foto_orientacao: string;
  canais: string;
  onde_guarda: string;
  pedido_profissional: string;
  esqueceu_medicamento: string;
  esquecimento_frequencia: string;
  esquecimento: string;
  lembrete_tipo: string;
  lembrete_atual: string;
  preparo_retorno: string;
  preparacao_consulta: string;
  limite_compartilhar: string;
  convite_clinica: 'opcao' | 'esperado' | 'obrigacao' | 'nao_sei';
  o_que_funciona: string;
  ja_pagou: string;
  ja_pagou_ou_tentou: string;
  pagaria: string;
  valor_pagaria: string;
  pagaria_por: string;
  quem_deveria_pagar: string;
  automatico_confianca: string;
  citacao: string;
  algo_mais: string;
  nota_interna: string;
};

const EMPTY: Draft = {
  perfil: '',
  momento: '',
  conduzido_por: '',
  termo_aceito: false,
  tempo_acompanhamento: '',
  foto_onde: '',
  foto_comparou: '',
  foto_teve_orientacao: '',
  foto_episodio: '',
  foto_orientacao: '',
  canais: '',
  onde_guarda: '',
  pedido_profissional: '',
  esqueceu_medicamento: '',
  esquecimento_frequencia: '',
  esquecimento: '',
  lembrete_tipo: '',
  lembrete_atual: '',
  preparo_retorno: '',
  preparacao_consulta: '',
  limite_compartilhar: '',
  convite_clinica: 'nao_sei',
  o_que_funciona: '',
  ja_pagou: '',
  ja_pagou_ou_tentou: '',
  pagaria: '',
  valor_pagaria: '',
  pagaria_por: '',
  quem_deveria_pagar: '',
  automatico_confianca: '',
  citacao: '',
  algo_mais: '',
  nota_interna: '',
};

const DRAFT_KEY = 'veltro-discovery-capilar-rascunho';
const STEPS = ['Acesso', 'Termo', 'Jornada', 'Foto', 'Onde guarda', 'Medicamento', 'Retorno', 'Pagamento', 'Enviar'];

function selected(value: string, id: string) {
  return value.split(',').includes(id);
}

function toggle(value: string, id: string) {
  const current = value.split(',').filter(Boolean);
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  return next.join(',');
}

function Choices({
  options,
  value,
  onChange,
  multiple = false,
}: {
  options: readonly { id: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  multiple?: boolean;
}) {
  return (
    <div className="disc-choices">
      {options.map((option) => {
        const on = multiple ? selected(value, option.id) : value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            className={`disc-choice${on ? ' is-on' : ''}`}
            onClick={() => onChange(multiple ? toggle(value, option.id) : option.id)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default function DiscoveryCapilarPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [code, setCode] = useState('');
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [codigo, setCodigo] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setDraft({ ...EMPTY, ...JSON.parse(raw) });
    } catch {
      /* rascunho inválido é ignorado */
    }
    fetch('/api/discovery/acesso')
      .then((res) => res.json())
      .then((data) => {
        if (data.unlocked) {
          setUnlocked(true);
          setStep(1);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!codigo) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft, codigo]);

  const progress = useMemo(() => Math.round((step / (STEPS.length - 1)) * 100), [step]);

  function patch(partial: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  async function unlock(e: FormEvent) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/discovery/acesso', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Não foi possível entrar.');
      return;
    }
    setUnlocked(true);
    setStep(1);
  }

  function next() {
    setError('');
    if (step === 1 && !draft.termo_aceito) {
      setError('Só siga se a pessoa aceitou o termo.');
      return;
    }
    if (step === 2 && (!draft.perfil || !draft.momento || draft.conduzido_por.trim().length < 2)) {
      setError('Preencha perfil, momento e quem está conduzindo.');
      return;
    }
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  }

  async function submit() {
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/discovery/entrevistas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Não foi possível salvar.');
        return;
      }
      localStorage.removeItem(DRAFT_KEY);
      setCodigo(data.codigo);
    } catch {
      setError('Sem conexão. O rascunho continua neste aparelho.');
    } finally {
      setSaving(false);
    }
  }

  function startAnother() {
    setDraft({ ...EMPTY, conduzido_por: draft.conduzido_por });
    setCodigo('');
    setStep(1);
    setError('');
  }

  const lastStep = STEPS.length - 1;

  return (
    <div className="disc-shell">
      <div className="disc-wrap">
        <div className="disc-top">
          <span className="disc-brand">
            Veltro<span>Digital</span>
          </span>
          <span className="disc-hint">Discovery · entrevista</span>
        </div>

        {codigo ? (
          <div className="disc-card">
            <span className="disc-kicker">Salvo no banco</span>
            <h1>Entrevista {codigo}</h1>
            <p className="disc-ok">As respostas já estão organizadas para a sessão.</p>
            <p className="disc-hint">Não anote nome, telefone nem foto. O código basta.</p>
            <div className="disc-actions">
              <button type="button" className="btn" onClick={startAnother}>
                Nova entrevista
              </button>
            </div>
          </div>
        ) : (
          <div className="disc-card">
            <span className="disc-kicker">
              {STEPS[step]} · {step + 1} de {STEPS.length}
            </span>
            <div className="disc-progress" aria-hidden="true">
              <i style={{ width: `${progress}%` }} />
            </div>

            {!unlocked && (
              <form onSubmit={unlock}>
                <h1>Código da entrevista</h1>
                <p className="disc-hint">Este código abre só o formulário da entrevista.</p>
                <label htmlFor="code">Código de acesso</label>
                <input
                  id="code"
                  type="password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  autoComplete="off"
                />
                <div className="disc-actions">
                  <button className="btn" type="submit">Entrar</button>
                </div>
              </form>
            )}

            {unlocked && step === 1 && (
              <>
                <h1>Leia o termo</h1>
                <p className="disc-say">
                  Esta conversa ajuda a entender como o acompanhamento acontece hoje. Não é consulta, não avalia o seu cabelo e não muda o seu atendimento. As notas ficam com a equipe do discovery, sem o seu nome. Você pode pular qualquer pergunta e pode parar quando quiser. Não vamos pedir foto sua.
                </p>
                <button
                  type="button"
                  className={`disc-choice${draft.termo_aceito ? ' is-on' : ''}`}
                  onClick={() => patch({ termo_aceito: !draft.termo_aceito })}
                >
                  A pessoa aceitou seguir
                </button>
              </>
            )}

            {unlocked && step === 2 && (
              <>
                <h1>Jornada</h1>
                <p className="disc-say">Você está em tratamento clínico, no pós-transplante, ou nos dois? Em que momento está agora?</p>
                <div className="disc-choices">
                  <button type="button" className={`disc-choice${draft.perfil === 'tratamento' ? ' is-on' : ''}`} onClick={() => patch({ perfil: 'tratamento' })}>Tratamento clínico</button>
                  <button type="button" className={`disc-choice${draft.perfil === 'pos' ? ' is-on' : ''}`} onClick={() => patch({ perfil: 'pos' })}>Pós-transplante</button>
                </div>
                <p className="disc-hint">Se estiver nos dois, marque o momento que motivou esta conversa.</p>
                <div className="disc-choices">
                  <button type="button" className={`disc-choice${draft.momento === 'inicio' ? ' is-on' : ''}`} onClick={() => patch({ momento: 'inicio' })}>Início</button>
                  <button type="button" className={`disc-choice${draft.momento === 'meio' ? ' is-on' : ''}`} onClick={() => patch({ momento: 'meio' })}>Meio do acompanhamento</button>
                  <button type="button" className={`disc-choice${draft.momento === 'retorno' ? ' is-on' : ''}`} onClick={() => patch({ momento: 'retorno' })}>Perto de um retorno</button>
                </div>
                <p className="disc-say">Há quanto tempo você acompanha o cabelo com algum cuidado ou tratamento?</p>
                <Choices options={TEMPO_OPCOES} value={draft.tempo_acompanhamento} onChange={(value) => patch({ tempo_acompanhamento: value })} />
                <label htmlFor="quem">Quem está conduzindo</label>
                <input id="quem" value={draft.conduzido_por} onChange={(e) => patch({ conduzido_por: e.target.value })} />
              </>
            )}

            {unlocked && step === 3 && (
              <>
                <h1>A última foto</h1>
                <p className="disc-say">Da última vez que precisou de uma foto da evolução, onde ela estava?</p>
                <Choices options={FOTO_ONDE_OPCOES} value={draft.foto_onde} onChange={(value) => patch({ foto_onde: value })} />
                <p className="disc-say">Nessa vez, você conseguiu comparar com uma foto anterior?</p>
                <Choices options={SIM_NAO_OPCOES} value={draft.foto_comparou} onChange={(value) => patch({ foto_comparou: value })} />
                <p className="disc-say">Alguém tinha explicado como fotografar: região, ângulo e luz?</p>
                <Choices options={SIM_NAO_OPCOES} value={draft.foto_teve_orientacao} onChange={(value) => patch({ foto_teve_orientacao: value })} />
                <p className="disc-hint">Se quiser, registre o que aconteceu, nas palavras da pessoa.</p>
                <textarea value={draft.foto_episodio} onChange={(e) => patch({ foto_episodio: e.target.value })} placeholder="O que aconteceu nessa vez" />
                <textarea value={draft.foto_orientacao} onChange={(e) => patch({ foto_orientacao: e.target.value })} placeholder="Como escolheu região, ângulo e luz" />
              </>
            )}

            {unlocked && step === 4 && (
              <>
                <h1>Onde a informação mora</h1>
                <p className="disc-say">Hoje, onde ficam as orientações, os remédios, os sintomas e os exames? Pode marcar mais de um.</p>
                <Choices multiple options={CANAL_OPCOES} value={draft.canais} onChange={(value) => patch({ canais: value })} />
                <textarea value={draft.onde_guarda} onChange={(e) => patch({ onde_guarda: e.target.value })} placeholder="Detalhe, se a pessoa quiser contar" />
                <p className="disc-say">Da última vez que o profissional pediu alguma dessas informações, o que ficou para trás?</p>
                <textarea value={draft.pedido_profissional} onChange={(e) => patch({ pedido_profissional: e.target.value })} />
              </>
            )}

            {unlocked && step === 5 && (
              <>
                <h1>Medicamento e lembrete</h1>
                <p className="disc-say">Você já esqueceu de tomar algum medicamento do tratamento do cabelo?</p>
                <Choices options={MEDICAMENTO_OPCOES} value={draft.esqueceu_medicamento} onChange={(value) => patch({ esqueceu_medicamento: value })} />
                <p className="disc-say">Com que frequência isso acontece?</p>
                <Choices options={FREQUENCIA_OPCOES} value={draft.esquecimento_frequencia} onChange={(value) => patch({ esquecimento_frequencia: value })} />
                <p className="disc-say">Como você lembra hoje?</p>
                <Choices options={LEMBRETE_OPCOES} value={draft.lembrete_tipo} onChange={(value) => patch({ lembrete_tipo: value })} />
                <p className="disc-hint">Se houve esquecimento, pergunte o que aconteceu depois. Não oriente dose nem tratamento.</p>
                <textarea value={draft.esquecimento} onChange={(e) => patch({ esquecimento: e.target.value })} placeholder="O que aconteceu quando esqueceu" />
                <textarea value={draft.lembrete_atual} onChange={(e) => patch({ lembrete_atual: e.target.value })} placeholder="Detalhe do lembrete, se houver" />
              </>
            )}

            {unlocked && step === 6 && (
              <>
                <h1>Retorno e limite</h1>
                <p className="disc-say">No último retorno ou consulta, como você chegou com as informações?</p>
                <Choices options={PREPARO_OPCOES} value={draft.preparo_retorno} onChange={(value) => patch({ preparo_retorno: value })} />
                <textarea value={draft.preparacao_consulta} onChange={(e) => patch({ preparacao_consulta: e.target.value })} placeholder="O que faltou, se faltou" />
                <p className="disc-say">O que você não gostaria de registrar ou de compartilhar?</p>
                <textarea value={draft.limite_compartilhar} onChange={(e) => patch({ limite_compartilhar: e.target.value })} />
                <p className="disc-say">Se a clínica convidasse você a organizar esse acompanhamento, isso soaria como opção, como esperado, ou como obrigação?</p>
                <div className="disc-choices">
                  <button type="button" className={`disc-choice${draft.convite_clinica === 'opcao' ? ' is-on' : ''}`} onClick={() => patch({ convite_clinica: 'opcao' })}>Opção</button>
                  <button type="button" className={`disc-choice${draft.convite_clinica === 'esperado' ? ' is-on' : ''}`} onClick={() => patch({ convite_clinica: 'esperado' })}>Esperado</button>
                  <button type="button" className={`disc-choice${draft.convite_clinica === 'obrigacao' ? ' is-on' : ''}`} onClick={() => patch({ convite_clinica: 'obrigacao' })}>Obrigação</button>
                  <button type="button" className={`disc-choice${draft.convite_clinica === 'nao_sei' ? ' is-on' : ''}`} onClick={() => patch({ convite_clinica: 'nao_sei' })}>Não soube dizer</button>
                </div>
                <p className="disc-say">O que no acompanhamento de hoje funciona bem e não deveria mudar?</p>
                <textarea value={draft.o_que_funciona} onChange={(e) => patch({ o_que_funciona: e.target.value })} />
              </>
            )}

            {unlocked && step === 7 && (
              <>
                <h1>Pagamento</h1>
                <p className="disc-hint">Não apresente aplicativo, não sugira preço e não diga que algo será lançado. Registre só o que a pessoa responder.</p>
                <p className="disc-say">Você já pagou ou já tentou alguma coisa para acompanhar o cabelo entre uma consulta e outra?</p>
                <Choices options={PAGOU_OPCOES} value={draft.ja_pagou} onChange={(value) => patch({ ja_pagou: value })} />
                <textarea value={draft.ja_pagou_ou_tentou} onChange={(e) => patch({ ja_pagou_ou_tentou: e.target.value })} placeholder="O que foi, e o que aconteceu depois" />
                <p className="disc-say">Se existisse um jeito automático de lembrar o cuidado, organizar as fotos e preparar o retorno, você pagaria por isso?</p>
                <Choices options={PAGARIA_OPCOES} value={draft.pagaria} onChange={(value) => patch({ pagaria: value })} />
                <p className="disc-say">Se pagasse, quanto por mês faria sentido?</p>
                <Choices options={VALOR_OPCOES} value={draft.valor_pagaria} onChange={(value) => patch({ valor_pagaria: value })} />
                <p className="disc-say">Pelo que você pagaria? Pode marcar mais de um.</p>
                <Choices multiple options={AUTOMATICO_OPCOES} value={draft.pagaria_por} onChange={(value) => patch({ pagaria_por: value })} />
                <p className="disc-say">Quem deveria pagar por isso?</p>
                <Choices options={QUEM_PAGA_OPCOES} value={draft.quem_deveria_pagar} onChange={(value) => patch({ quem_deveria_pagar: value })} />
                <p className="disc-say">Você confiaria em uma leitura automática da foto, sem o médico olhar?</p>
                <Choices options={CONFIANCA_OPCOES} value={draft.automatico_confianca} onChange={(value) => patch({ automatico_confianca: value })} />
              </>
            )}

            {unlocked && step === 8 && (
              <>
                <h1>Fechar a ficha</h1>
                <p className="disc-say">Tem alguma coisa do acompanhamento que eu não perguntei e que faz diferença para você?</p>
                <textarea value={draft.algo_mais} onChange={(e) => patch({ algo_mais: e.target.value })} />
                <label htmlFor="citacao">Citação curta, nas palavras da pessoa</label>
                <textarea id="citacao" value={draft.citacao} onChange={(e) => patch({ citacao: e.target.value })} />
                <label htmlFor="nota">Nota interna, depois da conversa. Não misture com a fala.</label>
                <textarea id="nota" value={draft.nota_interna} onChange={(e) => patch({ nota_interna: e.target.value })} />
                <p className="disc-hint">Não registre nome, telefone, foto nem prontuário. A resposta de preço é intenção declarada, não compra.</p>
              </>
            )}

            {error && <p className="disc-error">{error}</p>}

            {unlocked && !codigo && (
              <div className="disc-actions">
                {step > 1 && (
                  <button type="button" className="btn btn-outline" onClick={() => setStep((value) => value - 1)}>
                    Voltar
                  </button>
                )}
                {step < lastStep ? (
                  <button type="button" className="btn" onClick={next}>Continuar</button>
                ) : (
                  <button type="button" className="btn" onClick={submit} disabled={saving}>
                    {saving ? 'Salvando…' : 'Salvar entrevista'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
