import { createHmac, timingSafeEqual } from 'crypto';
import { getSql } from '@/lib/conformidade/db';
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
  idsOf,
} from '@/lib/discovery/campos';

export const FORM_COOKIE = 'vd_discovery_form';

export type Perfil = 'tratamento' | 'pos';
export type Momento = 'inicio' | 'meio' | 'retorno';
export type Convite = 'opcao' | 'esperado' | 'obrigacao' | 'nao_sei';

export type EntrevistaInput = {
  perfil: Perfil;
  momento: Momento;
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
  convite_clinica: Convite;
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

export type EntrevistaRow = EntrevistaInput & {
  id: string;
  codigo: string;
  created_at: string;
};

const PERFIS: Perfil[] = ['tratamento', 'pos'];
const MOMENTOS: Momento[] = ['inicio', 'meio', 'retorno'];
const CONVITES: Convite[] = ['opcao', 'esperado', 'obrigacao', 'nao_sei'];

function text(value: unknown, max = 4000): string {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function oneOf(value: unknown, allowed: string[]): string | null {
  const id = text(value, 40);
  if (!id) return '';
  return allowed.includes(id) ? id : null;
}

function manyOf(value: unknown, allowed: string[]): string | null {
  const raw = Array.isArray(value) ? value.map(String) : text(value, 200).split(',');
  const ids = raw.map((item) => item.trim()).filter(Boolean);
  if (ids.some((id) => !allowed.includes(id))) return null;
  return [...new Set(ids)].join(',');
}

export function checkFormCode(code: string): boolean {
  const expected = process.env.DISCOVERY_FORM_CODE;
  if (!expected) return false;
  const a = Buffer.from(code);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function isFormConfigured(): boolean {
  return Boolean(process.env.DISCOVERY_FORM_CODE);
}

export function createFormToken(): string {
  const exp = Date.now() + 1000 * 60 * 60 * 14;
  const payload = `form:${exp}`;
  const secret = process.env.DISCOVERY_FORM_CODE || 'unset';
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  return Buffer.from(`${payload}.${sig}`).toString('base64url');
}

export function verifyFormToken(token: string | undefined | null): boolean {
  if (!token || !process.env.DISCOVERY_FORM_CODE) return false;
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [payload, sig] = decoded.split('.');
    if (!payload || !sig) return false;
    const expected = createHmac('sha256', process.env.DISCOVERY_FORM_CODE).update(payload).digest('hex');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
    const exp = Number(payload.split(':')[1]);
    return Number.isFinite(exp) && Date.now() < exp;
  } catch {
    return false;
  }
}

export function parseEntrevista(body: unknown): EntrevistaInput | { error: string } {
  const raw = (body || {}) as Record<string, unknown>;
  const perfil = String(raw.perfil || '') as Perfil;
  const momento = String(raw.momento || '') as Momento;
  const convite = String(raw.convite_clinica || 'nao_sei') as Convite;
  const conduzido = text(raw.conduzido_por, 80);

  if (!raw.termo_aceito) return { error: 'O termo precisa ser aceito antes de registrar.' };
  if (!PERFIS.includes(perfil)) return { error: 'Informe se é tratamento clínico ou pós-transplante.' };
  if (!MOMENTOS.includes(momento)) return { error: 'Informe o momento da jornada.' };
  if (conduzido.length < 2) return { error: 'Informe quem está conduzindo a entrevista.' };
  if (!CONVITES.includes(convite)) return { error: 'Resposta de convite inválida.' };

  const coded = {
    tempo_acompanhamento: oneOf(raw.tempo_acompanhamento, idsOf(TEMPO_OPCOES)),
    foto_onde: oneOf(raw.foto_onde, idsOf(FOTO_ONDE_OPCOES)),
    foto_comparou: oneOf(raw.foto_comparou, idsOf(SIM_NAO_OPCOES)),
    foto_teve_orientacao: oneOf(raw.foto_teve_orientacao, idsOf(SIM_NAO_OPCOES)),
    canais: manyOf(raw.canais, idsOf(CANAL_OPCOES)),
    esqueceu_medicamento: oneOf(raw.esqueceu_medicamento, idsOf(MEDICAMENTO_OPCOES)),
    esquecimento_frequencia: oneOf(raw.esquecimento_frequencia, idsOf(FREQUENCIA_OPCOES)),
    lembrete_tipo: oneOf(raw.lembrete_tipo, idsOf(LEMBRETE_OPCOES)),
    preparo_retorno: oneOf(raw.preparo_retorno, idsOf(PREPARO_OPCOES)),
    ja_pagou: oneOf(raw.ja_pagou, idsOf(PAGOU_OPCOES)),
    pagaria: oneOf(raw.pagaria, idsOf(PAGARIA_OPCOES)),
    valor_pagaria: oneOf(raw.valor_pagaria, idsOf(VALOR_OPCOES)),
    pagaria_por: manyOf(raw.pagaria_por, idsOf(AUTOMATICO_OPCOES)),
    quem_deveria_pagar: oneOf(raw.quem_deveria_pagar, idsOf(QUEM_PAGA_OPCOES)),
    automatico_confianca: oneOf(raw.automatico_confianca, idsOf(CONFIANCA_OPCOES)),
  };
  if (Object.values(coded).some((value) => value === null)) {
    return { error: 'Há uma resposta de seleção inválida.' };
  }

  return {
    perfil,
    momento,
    conduzido_por: conduzido,
    termo_aceito: true,
    tempo_acompanhamento: coded.tempo_acompanhamento || '',
    foto_onde: coded.foto_onde || '',
    foto_comparou: coded.foto_comparou || '',
    foto_teve_orientacao: coded.foto_teve_orientacao || '',
    foto_episodio: text(raw.foto_episodio),
    foto_orientacao: text(raw.foto_orientacao),
    canais: coded.canais || '',
    onde_guarda: text(raw.onde_guarda),
    pedido_profissional: text(raw.pedido_profissional),
    esqueceu_medicamento: coded.esqueceu_medicamento || '',
    esquecimento_frequencia: coded.esquecimento_frequencia || '',
    esquecimento: text(raw.esquecimento),
    lembrete_tipo: coded.lembrete_tipo || '',
    lembrete_atual: text(raw.lembrete_atual),
    preparo_retorno: coded.preparo_retorno || '',
    preparacao_consulta: text(raw.preparacao_consulta),
    limite_compartilhar: text(raw.limite_compartilhar),
    convite_clinica: convite,
    o_que_funciona: text(raw.o_que_funciona),
    ja_pagou: coded.ja_pagou || '',
    ja_pagou_ou_tentou: text(raw.ja_pagou_ou_tentou),
    pagaria: coded.pagaria || '',
    valor_pagaria: coded.valor_pagaria || '',
    pagaria_por: coded.pagaria_por || '',
    quem_deveria_pagar: coded.quem_deveria_pagar || '',
    automatico_confianca: coded.automatico_confianca || '',
    citacao: text(raw.citacao, 500),
    algo_mais: text(raw.algo_mais),
    nota_interna: text(raw.nota_interna),
  };
}

export async function insertEntrevista(input: EntrevistaInput): Promise<EntrevistaRow> {
  const sql = getSql();
  const prefix = input.perfil === 'pos' ? 'P' : 'T';
  const seqRows =
    input.perfil === 'pos'
      ? await sql`SELECT nextval('discovery_pos_seq') AS n`
      : await sql`SELECT nextval('discovery_tratamento_seq') AS n`;
  const n = Number(seqRows[0]?.n || 0);
  const codigo = `${prefix}-${String(n).padStart(2, '0')}`;

  const rows = await sql`
    INSERT INTO discovery_entrevistas (
      codigo, perfil, momento, conduzido_por, termo_aceito,
      tempo_acompanhamento, foto_onde, foto_comparou, foto_teve_orientacao,
      foto_episodio, foto_orientacao, canais, onde_guarda, pedido_profissional,
      esqueceu_medicamento, esquecimento_frequencia, esquecimento, lembrete_tipo, lembrete_atual,
      preparo_retorno, preparacao_consulta, limite_compartilhar,
      convite_clinica, o_que_funciona, ja_pagou, ja_pagou_ou_tentou,
      pagaria, valor_pagaria, pagaria_por, quem_deveria_pagar, automatico_confianca,
      citacao, algo_mais, nota_interna
    ) VALUES (
      ${codigo}, ${input.perfil}, ${input.momento}, ${input.conduzido_por}, ${true},
      ${input.tempo_acompanhamento}, ${input.foto_onde}, ${input.foto_comparou}, ${input.foto_teve_orientacao},
      ${input.foto_episodio}, ${input.foto_orientacao}, ${input.canais}, ${input.onde_guarda}, ${input.pedido_profissional},
      ${input.esqueceu_medicamento}, ${input.esquecimento_frequencia}, ${input.esquecimento}, ${input.lembrete_tipo}, ${input.lembrete_atual},
      ${input.preparo_retorno}, ${input.preparacao_consulta}, ${input.limite_compartilhar},
      ${input.convite_clinica}, ${input.o_que_funciona}, ${input.ja_pagou}, ${input.ja_pagou_ou_tentou},
      ${input.pagaria}, ${input.valor_pagaria}, ${input.pagaria_por}, ${input.quem_deveria_pagar}, ${input.automatico_confianca},
      ${input.citacao}, ${input.algo_mais}, ${input.nota_interna}
    )
    RETURNING *
  `;
  return rows[0] as EntrevistaRow;
}

export async function listEntrevistas(): Promise<EntrevistaRow[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM discovery_entrevistas
    ORDER BY created_at DESC
    LIMIT 500
  `;
  return rows as EntrevistaRow[];
}

export const PERFIL_LABEL: Record<Perfil, string> = {
  tratamento: 'Tratamento clínico',
  pos: 'Pós-transplante',
};

export const MOMENTO_LABEL: Record<Momento, string> = {
  inicio: 'Início',
  meio: 'Meio do acompanhamento',
  retorno: 'Perto de um retorno',
};

export const CONVITE_LABEL: Record<Convite, string> = {
  opcao: 'Opção',
  esperado: 'Esperado',
  obrigacao: 'Obrigação',
  nao_sei: 'Não soube dizer',
};

export const SESSAO_PERGUNTAS: { key: keyof EntrevistaRow; label: string }[] = [
  { key: 'tempo_acompanhamento', label: 'Há quanto tempo acompanha' },
  { key: 'foto_onde', label: 'Onde estava a última foto' },
  { key: 'foto_comparou', label: 'Conseguiu comparar com foto anterior' },
  { key: 'foto_teve_orientacao', label: 'Recebeu orientação para fotografar' },
  { key: 'foto_episodio', label: 'Última vez que precisou mostrar ou achar uma foto' },
  { key: 'foto_orientacao', label: 'Região, ângulo, luz e orientação para fotografar' },
  { key: 'canais', label: 'Onde guarda as informações' },
  { key: 'onde_guarda', label: 'Detalhe de onde guarda' },
  { key: 'pedido_profissional', label: 'O que conseguiu levar quando o profissional pediu' },
  { key: 'esqueceu_medicamento', label: 'Esqueceu de tomar medicamento' },
  { key: 'esquecimento_frequencia', label: 'Frequência do esquecimento' },
  { key: 'esquecimento', label: 'Relato do esquecimento' },
  { key: 'lembrete_tipo', label: 'Como lembra hoje' },
  { key: 'lembrete_atual', label: 'Detalhe do lembrete' },
  { key: 'preparo_retorno', label: 'Como chegou no último retorno' },
  { key: 'preparacao_consulta', label: 'Preparação para a última consulta' },
  { key: 'limite_compartilhar', label: 'O que não registraria ou não compartilharia' },
  { key: 'o_que_funciona', label: 'O que já funciona e não deveria mudar' },
  { key: 'ja_pagou', label: 'Já pagou ou tentou algo para acompanhar' },
  { key: 'ja_pagou_ou_tentou', label: 'O que já pagou ou tentou' },
  { key: 'pagaria', label: 'Pagaria por acompanhamento automático' },
  { key: 'valor_pagaria', label: 'Quanto pagaria por mês' },
  { key: 'pagaria_por', label: 'Pelo que pagaria' },
  { key: 'quem_deveria_pagar', label: 'Quem deveria pagar' },
  { key: 'automatico_confianca', label: 'Confiança em algo automático' },
  { key: 'citacao', label: 'Citação curta' },
  { key: 'algo_mais', label: 'Algo que a pergunta não cobriu' },
];
