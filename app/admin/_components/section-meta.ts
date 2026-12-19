import type { AdminSection } from './AdminNav';

export const SECTION_META: Record<
  AdminSection,
  { tag: string; title: string; lead: string }
> = {
  home: {
    tag: 'Uso interno',
    title: 'Painel administrativo',
    lead: 'Escolha um relatório abaixo ou use o menu no topo.',
  },
  reports: {
    tag: 'Uso interno · leads',
    title: 'Leads e notas de conformidade',
    lead: 'Contato do lead + resumo numérico. Relatório detalhado não é gerado nem salvo online.',
  },
  consultations: {
    tag: 'Uso interno · analisador',
    title: 'Últimos sites consultados',
    lead: 'URLs analisadas no formulário público, com e-mail e WhatsApp. Selecione para exportar (Excel) ou excluir da base.',
  },
  entrevistas: {
    tag: 'Uso interno · discovery',
    title: 'Entrevistas do Discovery A',
    lead: 'Respostas salvas no Postgres, sem nome de paciente. O link enviado para a coleta abre só o formulário.',
  },
};