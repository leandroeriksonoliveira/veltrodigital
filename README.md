# Veltro Digital

Site institucional + **Analisador de Conformidade Digital** (Next.js).

## Stack

- Páginas de marketing: HTML estático em `public/`
- App Router: `/analisador` (cliente), `/admin` (hub), `/admin/reports` e `/admin/consultations` (interno)
- API: `/api/analisar`, `/api/admin/*`
- Banco: **Postgres Neon na Vercel Storage** (`db/schema.sql`)
- IA: OpenAI (`gpt-4o`) ou Anthropic (Claude)

## Banco de dados (Vercel)

1. No projeto Vercel → **Storage** → **Create Database** → **Neon**
2. A variável `DATABASE_URL` (ou `POSTGRES_URL`) é injetada automaticamente
3. Aplique o schema:

```bash
# puxe as env do projeto
vercel env pull .env.local --yes

# rode o SQL no Neon Console (SQL Editor) colando db/schema.sql
# ou via psql:
psql "$DATABASE_URL" -f db/schema.sql
```

## Setup local

```bash
cp .env.example .env.local
# preencha DATABASE_URL, OPENAI_API_KEY (ou ANTHROPIC) e ADMIN_PASSWORD

npm install
npm run dev
```

- Público: http://localhost:3000/analisador  
- Admin: http://localhost:3000/admin (menu) · `/admin/reports` · `/admin/consultations` (export Excel/CSV)
- Discovery: o link da coleta é http://localhost:3000/discovery/capilar e abre só o formulário, com o código `DISCOVERY_FORM_CODE`. As respostas ficam em `/admin/entrevistas`, com a senha do admin. O admin também consegue abrir o formulário.

Schema das entrevistas: `db/discovery-entrevistas.sql`. Não grave nome, telefone, foto nem prontuário.  

## Separação de relatórios

| Relatório | Onde | Conteúdo |
|-----------|------|----------|
| **Client report** | Tela `/analisador` + tabela `client_reports` | Nota 0–100, selo, CTA genérico, **penalidades possíveis em valores** (sem detalhar o erro) |
| **Internal report** | `/admin/reports` + tabela `internal_reports` | Red flags, normas, correções, pitch comercial — **nunca** retornado pela API pública |

## Fluxo

1. Usuário envia nome, profissão, link de rede e/ou site + contato.
2. Coleta pública: site (`lib/conformidade/site-audit.ts`) e/ou rede (`social-audit.ts`).
3. **Nota inicial local** (`lib/conformidade/local-score.ts`) — checklist + regras, **sem OpenAI** e **sem HTML/PDF**.
4. Backend salva lead + `client_report` no Postgres; a API pública devolve só a nota.
5. Relatórios HTML/PDF completos ficam no script local em `Conformidade Digital` (lote), não no `/analisador`.
6. Notificação comercial via `COMMERCIAL_NOTIFY_WEBHOOK` quando configurado.

## Deploy Vercel

Framework: **Next.js**. Defina as variáveis de `.env.example` (exceto `DATABASE_URL`, que vem do Storage Neon).
