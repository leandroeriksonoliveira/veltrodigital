'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import './discovery.css';

type Draft = {
  perfil: '' | 'tratamento' | 'pos';
  momento: '' | 'inicio' | 'meio' | 'retorno';
  conduzido_por: string;
  termo_aceito: boolean;
  foto_episodio: string;
  foto_orientacao: string;
  onde_guarda: string;
  pedido_profissional: string;
  esquecimento: string;
  lembrete_atual: string;
  preparacao_consulta: string;
  limite_compartilhar: string;
  convite_clinica: 'opcao' | 'esperado' | 'obrigacao' | 'nao_sei';
  o_que_funciona: string;
  ja_pagou_ou_tentou: string;
  citacao: string;
  algo_mais: string;
  nota_interna: string;
};

const EMPTY: Draft = {
  perfil: '',
  momento: '',
  conduzido_por: '',
  termo_aceito: false,
  foto_episodio: '',
  foto_orientacao: '',
  onde_guarda: '',
  pedido_profissional: '',
  esquecimento: '',
  lembrete_atual: '',
  preparacao_consulta: '',
  limite_compartilhar: '',
  convite_clinica: 'nao_sei',
  o_que_funciona: '',
  ja_pagou_ou_tentou: '',
  citacao: '',
  algo_mais: '',
  nota_interna: '',
};

const DRAFT_KEY = 'veltro-discovery-capilar-rascunho';
const STEPS = ['Acesso', 'Termo', 'Jornada', 'Foto', 'Onde guarda', 'Retorno', 'Limite', 'Enviar'];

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
                <label htmlFor="quem">Quem está conduzindo</label>
                <input id="quem" value={draft.conduzido_por} onChange={(e) => patch({ conduzido_por: e.target.value })} />
              </>
            )}

            {unlocked && step === 3 && (
              <>
                <h1>A última foto</h1>
                <p className="disc-say">Conte a última vez que você precisou mostrar ou achar uma foto da evolução do seu cabelo. O que você estava tentando fazer?</p>
                <p className="disc-hint">Aprofunde: onde estava, quanto tempo levou, se pediram outra foto. Se nunca precisou, registre isso.</p>
                <textarea value={draft.foto_episodio} onChange={(e) => patch({ foto_episodio: e.target.value })} />
                <p className="disc-say">Como você escolheu a região, o ângulo e a luz? Chegou a comparar com uma foto anterior? Alguém tinha explicado como fotografar?</p>
                <textarea value={draft.foto_orientacao} onChange={(e) => patch({ foto_orientacao: e.target.value })} />
              </>
            )}

            {unlocked && step === 4 && (
              <>
                <h1>Onde a informação mora</h1>
                <p className="disc-say">Hoje, onde ficam as orientações do tratamento, os remédios, os sintomas e os exames?</p>
                <p className="disc-hint">Anote o caminho: galeria, conversa, papel, pasta da clínica. Não abra o conteúdo.</p>
                <textarea value={draft.onde_guarda} onChange={(e) => patch({ onde_guarda: e.target.value })} />
                <p className="disc-say">Da última vez que o profissional pediu alguma dessas informações, o que você conseguiu levar e o que ficou para trás?</p>
                <textarea value={draft.pedido_profissional} onChange={(e) => patch({ pedido_profissional: e.target.value })} />
              </>
            )}

            {unlocked && step === 5 && (
              <>
                <h1>Esquecimento e retorno</h1>
                <p className="disc-say">Conte uma ocasião recente em que você esqueceu um cuidado, um registro ou um retorno. O que aconteceu?</p>
                <textarea value={draft.esquecimento} onChange={(e) => patch({ esquecimento: e.target.value })} />
                <p className="disc-say">Como você lembra hoje? Um lembrete já atrapalhou ou foi visto por outra pessoa?</p>
                <textarea value={draft.lembrete_atual} onChange={(e) => patch({ lembrete_atual: e.target.value })} />
                <p className="disc-say">Como foi a preparação para a última consulta ou retorno? O que você gostaria de ter tido à mão e não tinha?</p>
                <textarea value={draft.preparacao_consulta} onChange={(e) => patch({ preparacao_consulta: e.target.value })} />
              </>
            )}

            {unlocked && step === 6 && (
              <>
                <h1>Limite e o que já funciona</h1>
                <p className="disc-say">O que você não gostaria de registrar ou de compartilhar? Com quem, e por quê?</p>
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
                <p className="disc-say">Você já pagou ou já tentou alguma coisa para acompanhar o cabelo entre uma consulta e outra? O que foi, e o que aconteceu depois?</p>
                <textarea value={draft.ja_pagou_ou_tentou} onChange={(e) => patch({ ja_pagou_ou_tentou: e.target.value })} />
              </>
            )}

            {unlocked && step === 7 && (
              <>
                <h1>Fechar a ficha</h1>
                <p className="disc-say">Tem alguma coisa do acompanhamento que eu não perguntei e que faz diferença para você?</p>
                <textarea value={draft.algo_mais} onChange={(e) => patch({ algo_mais: e.target.value })} />
                <label htmlFor="citacao">Citação curta, nas palavras da pessoa</label>
                <textarea id="citacao" value={draft.citacao} onChange={(e) => patch({ citacao: e.target.value })} />
                <label htmlFor="nota">Nota interna, depois da conversa. Não misture com a fala.</label>
                <textarea id="nota" value={draft.nota_interna} onChange={(e) => patch({ nota_interna: e.target.value })} />
                <p className="disc-hint">Não registre nome, telefone, foto nem prontuário.</p>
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
                {step < 7 ? (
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
