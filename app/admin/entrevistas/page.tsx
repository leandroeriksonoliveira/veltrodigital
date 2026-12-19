'use client';

import { useEffect, useMemo, useState } from 'react';
import { AdminPageLayout, useAdminSessionContext } from '../_components/AdminPageLayout';

type Item = {
  id: string;
  codigo: string;
  perfil: 'tratamento' | 'pos';
  momento: 'inicio' | 'meio' | 'retorno';
  conduzido_por: string;
  convite_clinica: 'opcao' | 'esperado' | 'obrigacao' | 'nao_sei';
  created_at: string;
  foto_episodio: string;
  foto_orientacao: string;
  onde_guarda: string;
  pedido_profissional: string;
  esquecimento: string;
  lembrete_atual: string;
  preparacao_consulta: string;
  limite_compartilhar: string;
  o_que_funciona: string;
  ja_pagou_ou_tentou: string;
  citacao: string;
  algo_mais: string;
  nota_interna: string;
};

const PERFIL = { tratamento: 'Tratamento clínico', pos: 'Pós-transplante' };
const MOMENTO = { inicio: 'Início', meio: 'Meio', retorno: 'Retorno' };
const CONVITE = { opcao: 'Opção', esperado: 'Esperado', obrigacao: 'Obrigação', nao_sei: 'Não soube dizer' };

const PERGUNTAS: { key: keyof Item; label: string }[] = [
  { key: 'foto_episodio', label: 'Última foto' },
  { key: 'foto_orientacao', label: 'Como fotografou' },
  { key: 'onde_guarda', label: 'Onde guarda' },
  { key: 'pedido_profissional', label: 'O que levou ao profissional' },
  { key: 'esquecimento', label: 'Esquecimento' },
  { key: 'lembrete_atual', label: 'Como lembra' },
  { key: 'preparacao_consulta', label: 'Preparação da consulta' },
  { key: 'limite_compartilhar', label: 'O que não compartilharia' },
  { key: 'o_que_funciona', label: 'O que já funciona' },
  { key: 'ja_pagou_ou_tentou', label: 'O que já pagou ou tentou' },
  { key: 'citacao', label: 'Citação' },
  { key: 'algo_mais', label: 'Algo mais' },
];

function EntrevistasContent() {
  const { refreshSession } = useAdminSessionContext();
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState('');
  const [perfil, setPerfil] = useState<'todos' | 'tratamento' | 'pos'>('todos');
  const [aberta, setAberta] = useState<string | null>(null);

  async function load() {
    setError('');
    const res = await fetch('/api/admin/entrevistas');
    if (res.status === 401) {
      await refreshSession();
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Não foi possível carregar.');
      return;
    }
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  const filtradas = useMemo(
    () => (perfil === 'todos' ? items : items.filter((item) => item.perfil === perfil)),
    [items, perfil]
  );

  const tratamento = items.filter((item) => item.perfil === 'tratamento').length;
  const pos = items.filter((item) => item.perfil === 'pos').length;

  return (
    <>
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <strong>{items.length}</strong>
          <p className="lead" style={{ margin: 0 }}>entrevistas salvas</p>
        </div>
        <div className="card">
          <strong>{tratamento} tratamento · {pos} pós</strong>
          <p className="lead" style={{ margin: 0 }}>separadas por perfil</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button type="button" className="btn btn-outline" onClick={() => setPerfil('todos')}>Todas</button>
        <button type="button" className="btn btn-outline" onClick={() => setPerfil('tratamento')}>Tratamento</button>
        <button type="button" className="btn btn-outline" onClick={() => setPerfil('pos')}>Pós-transplante</button>
        <a className="btn" href="/api/admin/entrevistas?format=csv">Exportar CSV</a>
        <a className="btn btn-outline" href="/discovery/capilar">Abrir formulário</a>
      </div>

      {error && <p style={{ color: '#fecaca' }}>{error}</p>}

      <h2>Para ler na sessão, pergunta por pergunta</h2>
      <p className="lead">Cada bloco junta as respostas com o código da entrevista. Não há nome de paciente.</p>
      {PERGUNTAS.map((pergunta) => (
        <section key={pergunta.key} className="card" style={{ marginBottom: 12 }}>
          <h3>{pergunta.label}</h3>
          {filtradas.length === 0 && <p className="lead">Nenhuma resposta neste filtro.</p>}
          {filtradas.map((item) => (
            <p key={item.id}>
              <strong>{item.codigo}</strong> · {PERFIL[item.perfil]} · {String(item[pergunta.key] || 'Não respondido')}
            </p>
          ))}
        </section>
      ))}

      <section className="card" style={{ marginBottom: 12 }}>
        <h3>Como o convite da clínica soou</h3>
        {filtradas.map((item) => (
          <p key={item.id}>
            <strong>{item.codigo}</strong> · {CONVITE[item.convite_clinica]}
          </p>
        ))}
      </section>

      <h2>Fichas</h2>
      {filtradas.map((item) => (
        <article key={item.id} className="card" style={{ marginBottom: 10 }}>
          <button type="button" className="btn btn-outline" onClick={() => setAberta(aberta === item.id ? null : item.id)}>
            {item.codigo} · {PERFIL[item.perfil]} · {MOMENTO[item.momento]}
          </button>
          {aberta === item.id && (
            <div style={{ marginTop: 12 }}>
              <p>Conduziu: {item.conduzido_por}</p>
              <p>Quando: {new Date(item.created_at).toLocaleString('pt-BR')}</p>
              {PERGUNTAS.map((pergunta) => (
                <p key={pergunta.key}><strong>{pergunta.label}.</strong> {String(item[pergunta.key] || 'Não respondido')}</p>
              ))}
              <p><strong>Convite.</strong> {CONVITE[item.convite_clinica]}</p>
              <p><strong>Nota interna.</strong> {item.nota_interna || '—'}</p>
            </div>
          )}
        </article>
      ))}
    </>
  );
}

export default function AdminEntrevistasPage() {
  return (
    <AdminPageLayout section="entrevistas" wide>
      <EntrevistasContent />
    </AdminPageLayout>
  );
}
