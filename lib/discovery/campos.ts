export const TEMPO_OPCOES = [
  { id: 'menos_3m', label: 'Menos de 3 meses' },
  { id: '3_12m', label: 'De 3 a 12 meses' },
  { id: 'mais_12m', label: 'Mais de 12 meses' },
  { id: 'nao_sei', label: 'Não soube dizer' },
] as const;

export const FOTO_ONDE_OPCOES = [
  { id: 'galeria', label: 'Galeria do celular' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'clinica', label: 'Com a clínica' },
  { id: 'nao_tem', label: 'Não tinha foto' },
  { id: 'outro', label: 'Outro lugar' },
] as const;

export const SIM_NAO_OPCOES = [
  { id: 'sim', label: 'Sim' },
  { id: 'nao', label: 'Não' },
  { id: 'nao_tentou', label: 'Não tentou' },
  { id: 'nao_lembra', label: 'Não lembra' },
] as const;

export const CANAL_OPCOES = [
  { id: 'galeria', label: 'Galeria' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'papel', label: 'Papel ou receita' },
  { id: 'agenda', label: 'Agenda ou alarme' },
  { id: 'clinica', label: 'Pasta da clínica' },
  { id: 'nenhum', label: 'Não guarda' },
] as const;

export const MEDICAMENTO_OPCOES = [
  { id: 'sim_recente', label: 'Sim, nos últimos 30 dias' },
  { id: 'sim_antes', label: 'Sim, mas faz mais tempo' },
  { id: 'nao', label: 'Não esqueceu' },
  { id: 'nao_usa', label: 'Não usa medicamento' },
] as const;

export const FREQUENCIA_OPCOES = [
  { id: 'nunca', label: 'Nunca' },
  { id: 'uma_vez', label: 'Uma vez' },
  { id: 'algumas', label: 'Algumas vezes' },
  { id: 'frequente', label: 'Com frequência' },
  { id: 'nao_se_aplica', label: 'Não se aplica' },
] as const;

export const LEMBRETE_OPCOES = [
  { id: 'alarme', label: 'Alarme do celular' },
  { id: 'pessoa', label: 'Alguém lembra' },
  { id: 'clinica', label: 'A clínica lembra' },
  { id: 'nada', label: 'Nada, lembra sozinho' },
  { id: 'outro', label: 'Outro jeito' },
] as const;

export const PREPARO_OPCOES = [
  { id: 'levou_tudo', label: 'Levou o que precisava' },
  { id: 'faltou', label: 'Faltou alguma coisa' },
  { id: 'nao_preparou', label: 'Não se preparou' },
  { id: 'nao_teve', label: 'Ainda não teve retorno' },
] as const;

export const PAGOU_OPCOES = [
  { id: 'sim', label: 'Sim, já pagou ou tentou' },
  { id: 'nao', label: 'Não' },
  { id: 'nao_lembra', label: 'Não lembra' },
] as const;

export const PAGARIA_OPCOES = [
  { id: 'sim', label: 'Sim, pagaria' },
  { id: 'talvez', label: 'Talvez' },
  { id: 'nao', label: 'Não pagaria' },
  { id: 'nao_sei', label: 'Não soube dizer' },
] as const;

export const VALOR_OPCOES = [
  { id: 'nao_pagaria', label: 'Não pagaria' },
  { id: 'ate_9_90', label: 'Até R$ 9,90 por mês' },
  { id: '10_19_90', label: 'De R$ 10 a R$ 19,90' },
  { id: '20_29_90', label: 'De R$ 20 a R$ 29,90' },
  { id: 'acima_29_90', label: 'Mais de R$ 29,90' },
  { id: 'nao_sei', label: 'Não soube dizer' },
] as const;

export const AUTOMATICO_OPCOES = [
  { id: 'lembrete', label: 'Lembrete automático' },
  { id: 'organizar_fotos', label: 'Organizar as fotos' },
  { id: 'comparar', label: 'Comparar fotos de datas diferentes' },
  { id: 'relatorio', label: 'Resumo para a consulta' },
  { id: 'analise', label: 'Leitura automática da foto' },
  { id: 'nada', label: 'Nada disso' },
] as const;

export const QUEM_PAGA_OPCOES = [
  { id: 'paciente', label: 'O próprio paciente' },
  { id: 'clinica', label: 'A clínica' },
  { id: 'os_dois', label: 'Os dois' },
  { id: 'nao_sei', label: 'Não soube dizer' },
] as const;

export const CONFIANCA_OPCOES = [
  { id: 'confiaria', label: 'Confiaria' },
  { id: 'depende', label: 'Depende' },
  { id: 'nao_confiaria', label: 'Não confiaria' },
  { id: 'nao_sei', label: 'Não soube dizer' },
] as const;

export function labelOf(
  options: readonly { id: string; label: string }[],
  value: string
): string {
  if (!value) return 'Não respondido';
  return value
    .split(',')
    .map((part) => options.find((item) => item.id === part.trim())?.label || part.trim())
    .filter(Boolean)
    .join(', ');
}

export function idsOf(options: readonly { id: string }[]): string[] {
  return options.map((item) => item.id);
}
