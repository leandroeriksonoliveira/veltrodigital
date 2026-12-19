import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, verifyAdminToken } from '@/lib/conformidade/admin-auth';
import { isDbConfigured } from '@/lib/conformidade/db';
import {
  FORM_COOKIE,
  insertEntrevista,
  parseEntrevista,
  verifyFormToken,
} from '@/lib/discovery/entrevistas';

function canFillForm(req: NextRequest): boolean {
  return (
    verifyFormToken(req.cookies.get(FORM_COOKIE)?.value) ||
    verifyAdminToken(req.cookies.get(COOKIE_NAME)?.value)
  );
}

export async function GET() {
  return NextResponse.json(
    { error: 'As respostas ficam no painel admin.' },
    { status: 403 }
  );
}

export async function POST(req: NextRequest) {
  if (!canFillForm(req)) {
    return NextResponse.json({ error: 'Entre com o código de acesso.' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: 'Banco não configurado. Conecte o Postgres Neon na Vercel.' },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const parsed = parseEntrevista(body);
  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const row = await insertEntrevista(parsed);
    return NextResponse.json({ ok: true, codigo: row.codigo });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Falha ao salvar';
    const missing = /discovery_entrevistas|does not exist/i.test(message);
    return NextResponse.json(
      {
        error: missing
          ? 'A tabela de entrevistas ainda não foi criada no banco.'
          : 'Não foi possível salvar a entrevista.',
      },
      { status: 500 }
    );
  }
}
