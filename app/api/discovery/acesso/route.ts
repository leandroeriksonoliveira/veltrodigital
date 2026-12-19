import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, verifyAdminToken } from '@/lib/conformidade/admin-auth';
import { checkFormCode, createFormToken, FORM_COOKIE, isFormConfigured, verifyFormToken } from '@/lib/discovery/entrevistas';

export async function GET(req: NextRequest) {
  const formOk = verifyFormToken(req.cookies.get(FORM_COOKIE)?.value);
  const adminOk = verifyAdminToken(req.cookies.get(COOKIE_NAME)?.value);
  return NextResponse.json({ unlocked: formOk || adminOk });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(FORM_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}

export async function POST(req: NextRequest) {
  if (!isFormConfigured()) {
    return NextResponse.json(
      { error: 'Formulário ainda não liberado. Falta o código de acesso no servidor.' },
      { status: 503 }
    );
  }
  const body = await req.json().catch(() => ({}));
  const code = String(body.code || '');
  if (!checkFormCode(code)) {
    return NextResponse.json({ error: 'Código inválido.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(FORM_COOKIE, createFormToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 14,
  });
  return res;
}
