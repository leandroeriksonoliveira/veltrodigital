import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, verifyAdminToken } from '@/lib/conformidade/admin-auth';
import { isDbConfigured } from '@/lib/conformidade/db';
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
  labelOf,
} from '@/lib/discovery/campos';
import {
  CONVITE_LABEL,
  listEntrevistas,
  MOMENTO_LABEL,
  PERFIL_LABEL,
  SESSAO_PERGUNTAS,
  type EntrevistaRow,
} from '@/lib/discovery/entrevistas';

const CSV_OPTIONS: Partial<Record<keyof EntrevistaRow, readonly { id: string; label: string }[]>> = {
  tempo_acompanhamento: TEMPO_OPCOES,
  foto_onde: FOTO_ONDE_OPCOES,
  foto_comparou: SIM_NAO_OPCOES,
  foto_teve_orientacao: SIM_NAO_OPCOES,
  canais: CANAL_OPCOES,
  esqueceu_medicamento: MEDICAMENTO_OPCOES,
  esquecimento_frequencia: FREQUENCIA_OPCOES,
  lembrete_tipo: LEMBRETE_OPCOES,
  preparo_retorno: PREPARO_OPCOES,
  ja_pagou: PAGOU_OPCOES,
  pagaria: PAGARIA_OPCOES,
  valor_pagaria: VALOR_OPCOES,
  pagaria_por: AUTOMATICO_OPCOES,
  quem_deveria_pagar: QUEM_PAGA_OPCOES,
  automatico_confianca: CONFIANCA_OPCOES,
};

function unauthorized() {
  return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
}

function csvEscape(value: string): string {
  const text = String(value ?? '');
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toCsv(rows: EntrevistaRow[]): string {
  const headers = [
    'codigo',
    'data',
    'perfil',
    'momento',
    'conduzido_por',
    ...SESSAO_PERGUNTAS.map((item) => item.key),
    'convite_clinica',
    'nota_interna',
  ];
  const lines = [headers.join(',')];
  for (const row of rows) {
    const values = [
      row.codigo,
      row.created_at,
      PERFIL_LABEL[row.perfil],
      MOMENTO_LABEL[row.momento],
      row.conduzido_por,
      ...SESSAO_PERGUNTAS.map((item) => {
        const raw = String(row[item.key] ?? '');
        const options = CSV_OPTIONS[item.key];
        return options ? labelOf(options, raw) : raw;
      }),
      CONVITE_LABEL[row.convite_clinica],
      row.nota_interna,
    ].map((value) => csvEscape(String(value)));
    lines.push(values.join(','));
  }
  return lines.join('\n');
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!verifyAdminToken(token)) return unauthorized();
  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: 'Banco não configurado (DATABASE_URL / Neon na Vercel)' },
      { status: 503 }
    );
  }

  try {
    const rows = await listEntrevistas();
    if (req.nextUrl.searchParams.get('format') === 'csv') {
      const stamp = new Date().toISOString().slice(0, 10);
      return new NextResponse(toCsv(rows), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="entrevistas-discovery-${stamp}.csv"`,
          'Cache-Control': 'no-store',
        },
      });
    }
    return NextResponse.json({ items: rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    const missing = /discovery_entrevistas|does not exist/i.test(message);
    return NextResponse.json(
      {
        error: missing
          ? 'A tabela de entrevistas ainda não foi criada no banco.'
          : 'Não foi possível ler as entrevistas.',
      },
      { status: 500 }
    );
  }
}
