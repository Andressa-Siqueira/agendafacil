# Relatório Técnico — Frontend AgendaFácil

> **Gerado em:** 2026-02-19  
> **Escopo:** Análise completa do frontend (`apps/frontend/`) para conversão multi-tenant → single-tenant  
> **Backend:** NÃO será alterado

---

## Sumário

1. [Estrutura de Pastas](#1-estrutura-de-pastas)
2. [Rotas Existentes (App Router)](#2-rotas-existentes-app-router)
3. [Componentes Principais](#3-componentes-principais)
4. [Providers Ativos](#4-providers-ativos)
5. [Middleware](#5-middleware)
6. [Configuração de Locale (i18n)](#6-configuração-de-locale-i18n)
7. [Código Relacionado a Tenant](#7-código-relacionado-a-tenant)
8. [Dependências Não Utilizadas](#8-dependências-não-utilizadas)
9. [Arquivos Obsoletos ou Duplicados](#9-arquivos-obsoletos-ou-duplicados)
10. [Possíveis Erros Arquiteturais](#10-possíveis-erros-arquiteturais)
11. [Imports Quebrados](#11-imports-quebrados)
12. [Código Morto](#12-código-morto)
13. [Hooks Não Utilizados](#13-hooks-não-utilizados)
14. [Contextos Não Utilizados](#14-contextos-não-utilizados)
15. [Problemas de Compilação](#15-problemas-de-compilação)

---

## 1. Estrutura de Pastas

```
apps/frontend/
├── .eslintrc.json
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── docs/
│   └── PROJECT_REPORT.md          ← este arquivo
├── scripts/
│   ├── create-user-with-password.mjs
│   ├── invite-user.mjs
│   ├── set-platform-super-admin.mjs
│   ├── supabase-insert-platform-super-admin.sql
│   ├── supabase-master_security_user-table.sql
│   ├── supabase-multi-tenant-rbac.sql
│   ├── supabase-platform-tenant.sql
│   └── supabase-rls-master_security_user.sql
└── src/
    ├── middleware.ts
    ├── config/
    │   └── locale.ts
    ├── components/
    │   ├── Providers.tsx
    │   └── admin/
    │       └── AdminSidebar.tsx
    ├── hooks/                      ← VAZIO
    ├── lib/
    │   ├── admin-auth.ts
    │   ├── request-utils.ts
    │   ├── tenant.ts
    │   ├── auth/
    │   │   └── requirePlatformSuperAdmin.ts
    │   ├── supabase/
    │   │   ├── admin.ts
    │   │   ├── client.ts
    │   │   └── server.ts
    │   └── tenant/                 ← VAZIO
    ├── messages/
    │   ├── en.json
    │   ├── pt-BR.json
    │   └── platform.ts
    └── app/
        ├── globals.css
        ├── layout.tsx              ← Root layout
        ├── page.tsx                ← Redirect → /pt-BR/login
        ├── auth/
        │   └── callback/
        │       └── route.ts
        ├── api/
        │   ├── auth/
        │   │   └── me/
        │   │       └── route.ts
        │   ├── admin/
        │   │   └── users/
        │   │       ├── route.ts
        │   │       └── [userId]/
        │   │           ├── route.ts
        │   │           └── resend-invite/
        │   │               └── route.ts
        │   └── platform/
        │       └── tenants/
        │           ├── route.ts
        │           └── [id]/
        │               ├── route.ts
        │               └── resend-invite/
        │                   └── route.ts
        └── [locale]/
            ├── layout.tsx
            ├── error.tsx
            ├── (auth)/
            │   ├── layout.tsx
            │   ├── error.tsx
            │   ├── login/
            │   │   └── page.tsx
            │   ├── forgot-password/
            │   │   └── page.tsx
            │   └── reset-password/
            │       └── page.tsx
            ├── (platform)/
            │   └── platform/
            │       ├── layout.tsx
            │       ├── loading.tsx
            │       ├── page.tsx
            │       ├── PlatformLayoutClient.tsx
            │       ├── RedirectToAdmin.tsx
            │       └── tenants/
            │           ├── new/
            │           │   └── page.tsx
            │           └── [id]/
            │               └── page.tsx
            ├── admin/
            │   ├── layout.tsx
            │   ├── loading.tsx
            │   ├── page.tsx
            │   ├── AdminLayoutClient.tsx
            │   ├── bookings/
            │   │   └── page.tsx
            │   ├── settings/
            │   │   └── page.tsx
            │   ├── units/
            │   │   └── page.tsx
            │   └── users/
            │       └── page.tsx
            └── u/
                └── [unitSlug]/
                    ├── page.tsx
                    └── agendar/
                        └── page.tsx
```

---

## 2. Rotas Existentes (App Router)

### 2.1 Páginas (UI)

| Rota | Arquivo | Tipo | Descrição |
|------|---------|------|-----------|
| `/` | `src/app/page.tsx` | Server | Redirect → `/{DEFAULT_LOCALE}/login` |
| `/{locale}` | `src/app/[locale]/layout.tsx` | Server | Layout com `NextIntlClientProvider` + `Providers` |
| `/{locale}/login` | `src/app/[locale]/(auth)/login/page.tsx` | Client | Formulário de login (Supabase Auth) |
| `/{locale}/forgot-password` | `src/app/[locale]/(auth)/forgot-password/page.tsx` | Client | Recuperação de senha |
| `/{locale}/reset-password` | `src/app/[locale]/(auth)/reset-password/page.tsx` | Client | Redefinição de senha |
| `/{locale}/admin` | `src/app/[locale]/admin/page.tsx` | Server | Dashboard admin (placeholder) |
| `/{locale}/admin/users` | `src/app/[locale]/admin/users/page.tsx` | Client | Listagem de usuários |
| `/{locale}/admin/units` | `src/app/[locale]/admin/units/page.tsx` | Server | Cadastro de unidades (placeholder) |
| `/{locale}/admin/bookings` | `src/app/[locale]/admin/bookings/page.tsx` | Server | Acompanhamento (placeholder) |
| `/{locale}/admin/settings` | `src/app/[locale]/admin/settings/page.tsx` | Server | Configurações (placeholder) |
| `/{locale}/platform` | `src/app/[locale]/(platform)/platform/page.tsx` | Client | Lista de tenants (platform super admin) |
| `/{locale}/platform/tenants/new` | `src/app/[locale]/(platform)/platform/tenants/new/page.tsx` | Client | Cadastro de novo tenant |
| `/{locale}/platform/tenants/{id}` | `src/app/[locale]/(platform)/platform/tenants/[id]/page.tsx` | Client | Detalhe/edição de tenant |
| `/{locale}/u/{unitSlug}` | `src/app/[locale]/u/[unitSlug]/page.tsx` | Server | Página pública da unidade |
| `/{locale}/u/{unitSlug}/agendar` | `src/app/[locale]/u/[unitSlug]/agendar/page.tsx` | Server | Wizard de agendamento (placeholder) |

### 2.2 API Routes

| Rota | Métodos | Arquivo | Descrição |
|------|---------|---------|-----------|
| `/api/auth/me` | GET | `src/app/api/auth/me/route.ts` | Retorna perfil do usuário autenticado |
| `/api/admin/users` | GET, POST | `src/app/api/admin/users/route.ts` | Lista/cria usuários do tenant |
| `/api/admin/users/{userId}` | PATCH, DELETE | `src/app/api/admin/users/[userId]/route.ts` | Edita/exclui usuário |
| `/api/admin/users/{userId}/resend-invite` | POST | `src/app/api/admin/users/[userId]/resend-invite/route.ts` | Reenvia convite |
| `/api/platform/tenants` | GET, POST | `src/app/api/platform/tenants/route.ts` | Lista/cria tenants |
| `/api/platform/tenants/{id}` | GET, PATCH | `src/app/api/platform/tenants/[id]/route.ts` | Detalhe/edita tenant |
| `/api/platform/tenants/{id}/resend-invite` | POST | `src/app/api/platform/tenants/[id]/resend-invite/route.ts` | Reenvia convite do admin do tenant |
| `/auth/callback` | GET | `src/app/auth/callback/route.ts` | Callback OAuth/magic link Supabase |

### 2.3 Layouts

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `src/app/layout.tsx` | Server | Root layout (html, body, globals.css) |
| `src/app/[locale]/layout.tsx` | Server | Locale layout (NextIntlClientProvider, Providers) |
| `src/app/[locale]/(auth)/layout.tsx` | Server | Layout de autenticação (split-screen) |
| `src/app/[locale]/admin/layout.tsx` | Server | Layout admin (auth check + AdminLayoutClient) |
| `src/app/[locale]/(platform)/platform/layout.tsx` | Server | Layout plataforma (auth + role check) |

---

## 3. Componentes Principais

| Componente | Arquivo | Tipo | Descrição |
|------------|---------|------|-----------|
| `Providers` | `src/components/Providers.tsx` | Client | Wrapper vazio (`<>{children}</>`) — sem providers reais |
| `AdminSidebar` | `src/components/admin/AdminSidebar.tsx` | Client | Sidebar do painel admin com 5 itens de menu |
| `AdminLayoutClient` | `src/app/[locale]/admin/AdminLayoutClient.tsx` | Client | Header + sidebar + main do admin |
| `PlatformLayoutClient` | `src/app/[locale]/(platform)/platform/PlatformLayoutClient.tsx` | Client | Header + main do painel plataforma |
| `RedirectToAdmin` | `src/app/[locale]/(platform)/platform/RedirectToAdmin.tsx` | Client | Desloga e redireciona se não é platform super admin |

---

## 4. Providers Ativos

| Provider | Arquivo | Descrição |
|----------|---------|-----------|
| `NextIntlClientProvider` | `src/app/[locale]/layout.tsx:30` | Provider de i18n do next-intl. Carrega mensagens do locale. |
| `Providers` | `src/components/Providers.tsx` | **Wrapper vazio** — não encapsula nenhum provider real. |

**Observação:** Não há `TenantProvider`, `AuthProvider`, `ThemeProvider` ou qualquer outro context provider customizado. O `Providers` é um shell vazio.

---

## 5. Middleware

**Arquivo:** [`src/middleware.ts`](../src/middleware.ts)

### O que faz:

1. **Ignora rotas estáticas** — `/_next`, `/api`, `/auth`, arquivos com extensão (linha 27-34)
2. **Refresh de sessão Supabase** — Cria `createServerClient` e chama `supabase.auth.getUser()` para manter cookies atualizados (linhas 44-65)
3. **Redirect de locale** — Redireciona `/` → `/pt-BR` e adiciona locale ao pathname se ausente (linhas 68-75)

### Lógica de tenant:
**NENHUMA.** O middleware não contém nenhuma lógica de tenant, subdomínio, ou resolução de tenant. Ele lida apenas com locale e sessão Supabase.

### Lógica de locale:
- Locales suportados: `['pt-BR', 'en']` (hardcoded na linha 4)
- Locale padrão: `'pt-BR'` (hardcoded na linha 5)
- **Nota:** O middleware define `DEFAULT_LOCALE` localmente em vez de importar de `@/config/locale`

### Matcher:
```js
'/((?!_next/static|_next/image|favicon.ico).*)'
```

---

## 6. Configuração de Locale (i18n)

### Dependência
- `next-intl` v3.26.0 (em `package.json`)

### Configuração
- **Locales suportados:** `['pt-BR', 'en']` (hardcoded no middleware)
- **Locale padrão:** `'pt-BR'`
- **Arquivos de mensagens:**
  - `src/messages/pt-BR.json` — 21 linhas, chaves: `app`, `auth`, `admin`
  - `src/messages/en.json` — 21 linhas, mesmas chaves
  - `src/messages/platform.ts` — Mensagens da plataforma (pt-BR e en-US), **NÃO USADO** em nenhum componente

### Uso real
- `NextIntlClientProvider` é configurado em `src/app/[locale]/layout.tsx`
- **NENHUM hook de tradução é usado** (`useTranslations`, `useIntl`, `useMessages`, `useLocale` — 0 ocorrências)
- Todos os textos da UI estão hardcoded em português nos componentes
- O `next-intl` está instalado e configurado mas **efetivamente não é utilizado para tradução**

### Problemas
1. O middleware define `SUPPORTED_LOCALES` e `DEFAULT_LOCALE` localmente em vez de usar `@/config/locale`
2. `next-intl` não tem arquivo de configuração (`i18n.ts` ou `next-intl.config.ts`)
3. As mensagens JSON existem mas nenhum componente as consome via hooks

---

## 7. Código Relacionado a Tenant

### 7.1 Resumo

O sistema tem **dois modos de operação de tenant** coexistindo:

1. **Single-tenant stub** (`src/lib/tenant.ts`) — Retorna `1` fixo, usado nas páginas públicas
2. **Multi-tenant via Supabase** — Toda a seção `(platform)` e APIs de platform gerenciam múltiplos tenants via tabelas `master_tenant`, `master_tenant_domain`, `master_security_user`

### 7.2 Arquivos com referências a tenant

#### `src/lib/tenant.ts` (linhas 1-7)
- **Tipo:** Single-tenant stub
- **Função:** `getTenantId()` retorna `1` fixo
- **Usado por:** `u/[unitSlug]/page.tsx`, `u/[unitSlug]/agendar/page.tsx`
- **Ação para single-tenant:** Manter como está (já é single-tenant)

#### `src/lib/admin-auth.ts` (linhas 1-99)
- **Referências:** `id_tenant` na interface `SecurityProfile` (linha 6), queries com `id_tenant` (linhas 36, 54, 75, 91)
- **Tipo:** Lê `id_tenant` do perfil do usuário no Supabase
- **Ação para single-tenant:** O campo `id_tenant` vem do banco; como o backend não muda, manter. Pode-se simplificar removendo a lógica de fallback para `profiles` se não for necessária.

#### `src/lib/auth/requirePlatformSuperAdmin.ts` (linhas 1-59)
- **Referências:** `master_tenant` (linhas 15, 46), `id_tenant` (linhas 17, 48), `is_platform` (linhas 19, 51)
- **Tipo:** Verifica se o usuário é super admin do tenant plataforma
- **Ação para single-tenant:** **REMOVER INTEIRAMENTE** — conceito de "platform super admin" não faz sentido em single-tenant

#### `src/app/[locale]/(platform)/` — **TODA A PASTA**
- **Arquivos:**
  - `platform/layout.tsx` — Verifica `getIsPlatformSuperAdmin()`
  - `platform/page.tsx` — Lista tenants via `/api/platform/tenants`
  - `platform/loading.tsx` — Loading spinner
  - `platform/PlatformLayoutClient.tsx` — Header do painel plataforma
  - `platform/RedirectToAdmin.tsx` — Redirect se não é platform admin
  - `platform/tenants/new/page.tsx` — Formulário de criação de tenant
  - `platform/tenants/[id]/page.tsx` — Detalhe/edição de tenant
- **Ação para single-tenant:** **REMOVER TODA A PASTA** — gerenciamento de múltiplos tenants

#### `src/app/api/platform/` — **TODA A PASTA**
- **Arquivos:**
  - `tenants/route.ts` — GET (lista tenants), POST (cria tenant + domínio + admin)
  - `tenants/[id]/route.ts` — GET (detalhe), PATCH (edita tenant)
  - `tenants/[id]/resend-invite/route.ts` — POST (reenvia convite do admin do tenant)
- **Ação para single-tenant:** **REMOVER TODA A PASTA**

#### `src/app/api/admin/users/route.ts` (linhas 1-281)
- **Referências:** `id_tenant` (linhas 34, 80, 207-208, 227, 256), `tenant_id` (linhas 31, 34, 207, 227)
- **Tipo:** Filtra usuários por `id_tenant` do perfil do admin logado
- **Ação para single-tenant:** Manter a filtragem por tenant (vem do banco), mas remover dados mock (linhas 125-157)

#### `src/app/api/admin/users/[userId]/route.ts` (linhas 1-206)
- **Referências:** `tenant_id` (linhas 30, 34, 160, 164), `id_tenant` (linhas 77, 81, 185, 189)
- **Tipo:** Verifica que o usuário pertence ao mesmo tenant do admin
- **Ação para single-tenant:** Manter (segurança)

#### `src/app/api/admin/users/[userId]/resend-invite/route.ts` (linhas 1-93)
- **Referências:** `tenant_id` (linhas 37, 41), `id_tenant` (linhas 59, 63)
- **Tipo:** Verifica mesmo tenant antes de reenviar convite
- **Ação para single-tenant:** Manter (segurança)

#### `src/app/api/auth/me/route.ts` (linhas 1-22)
- **Referências:** `getIsPlatformSuperAdmin()` (linha 13), retorna `is_platform_super_admin` (linha 20)
- **Ação para single-tenant:** Remover chamada a `getIsPlatformSuperAdmin()` e campo `is_platform_super_admin`

#### `src/app/[locale]/(auth)/login/page.tsx` (linhas 1-197)
- **Referências:** `isPlatformSuperAdmin` (linhas 41, 46, 53, 83, 88, 96)
- **Tipo:** Após login, redireciona para `/platform` se é platform super admin
- **Ação para single-tenant:** Remover lógica de `isPlatformSuperAdmin`, sempre redirecionar para `/admin`

#### `src/messages/platform.ts` (linhas 1-84)
- **Tipo:** Mensagens i18n do painel plataforma (pt-BR e en-US)
- **Ação para single-tenant:** **REMOVER** — não é usado em nenhum componente e é específico de multi-tenant

#### `src/app/[locale]/u/[unitSlug]/page.tsx` (linhas 1-93)
- **Referências:** `getTenantId()` (linha 18), `.eq('id_tenant', tenantId)` (linha 25)
- **Ação para single-tenant:** Manter (já usa stub single-tenant)

#### `src/app/[locale]/u/[unitSlug]/agendar/page.tsx` (linhas 1-44)
- **Referências:** `getTenantId()` (linha 12), `.eq('id_tenant', tenantId)` (linha 18)
- **Ação para single-tenant:** Manter (já usa stub single-tenant)

---

## 8. Dependências Não Utilizadas

### `package.json` — dependencies

| Pacote | Versão | Status | Detalhes |
|--------|--------|--------|----------|
| `next` | 14.1.0 | ✅ Usado | Framework principal |
| `react` | ^18.2.0 | ✅ Usado | — |
| `react-dom` | ^18.2.0 | ✅ Usado | — |
| `@supabase/ssr` | ^0.8.0 | ✅ Usado | `createServerClient`, `createBrowserClient` |
| `@supabase/supabase-js` | ^2.97.0 | ✅ Usado | `createClient` em `admin.ts` |
| `lucide-react` | ^0.574.0 | ✅ Usado | Ícones em 19 arquivos |
| `next-intl` | ^3.26.0 | ⚠️ **Subutilizado** | Apenas `NextIntlClientProvider` é usado; nenhum hook de tradução (`useTranslations`, etc.) é chamado. As mensagens JSON existem mas não são consumidas. |

### `package.json` — devDependencies

| Pacote | Versão | Status |
|--------|--------|--------|
| `@types/node` | ^20.10.6 | ✅ Usado |
| `@types/react` | ^18.2.47 | ✅ Usado |
| `@types/react-dom` | ^18.2.18 | ✅ Usado |
| `autoprefixer` | ^10.4.16 | ✅ Usado (postcss.config.js) |
| `eslint` | ^8.56.0 | ✅ Usado |
| `eslint-config-next` | 14.1.0 | ✅ Usado |
| `postcss` | ^8.4.33 | ✅ Usado |
| `rimraf` | ^5.0.5 | ✅ Usado (script `dev:clean`) |
| `tailwindcss` | ^3.4.1 | ✅ Usado |
| `typescript` | ^5.3.3 | ✅ Usado |

---

## 9. Arquivos Obsoletos ou Duplicados

| Arquivo/Diretório | Motivo |
|--------------------|--------|
| `src/hooks/` | **Diretório vazio** — nenhum hook customizado existe |
| `src/lib/tenant/` | **Diretório vazio** — o arquivo `tenant.ts` está em `src/lib/tenant.ts`, não dentro desta pasta |
| `src/messages/platform.ts` | **Não importado** por nenhum componente — `platformMessages` e `PlatformMessageKey` não são usados |
| `src/lib/request-utils.ts` | **Não importado** — `getRequestBaseUrl()` é exportado mas nunca chamado |
| `src/app/[locale]/(platform)/` | **Inteira seção de plataforma** — será removida na conversão single-tenant |
| `src/app/api/platform/` | **Inteira seção de API plataforma** — será removida na conversão single-tenant |
| `src/lib/auth/requirePlatformSuperAdmin.ts` | Será obsoleto após remoção da plataforma |
| `scripts/supabase-multi-tenant-rbac.sql` | Script SQL de RBAC multi-tenant |
| `scripts/supabase-platform-tenant.sql` | Script SQL de tenant plataforma |
| `scripts/set-platform-super-admin.mjs` | Script para definir platform super admin |

---

## 10. Possíveis Erros Arquiteturais

### 10.1 Classes CSS inexistentes
**Severidade:** 🔴 Alta

As seguintes classes CSS são usadas nos componentes mas **não estão definidas** em `globals.css` nem em nenhum outro arquivo CSS:

| Classe | Arquivos que usam |
|--------|-------------------|
| `btn` | `platform/page.tsx`, `tenants/new/page.tsx`, `tenants/[id]/page.tsx` |
| `btn-primary` | `platform/page.tsx`, `tenants/new/page.tsx` |
| `btn-secondary` | `tenants/new/page.tsx`, `tenants/[id]/page.tsx` |
| `btn-sm` | `tenants/[id]/page.tsx` |
| `card` | `platform/page.tsx`, `tenants/new/page.tsx`, `tenants/[id]/page.tsx` |
| `input` | `tenants/new/page.tsx` |
| `input-wrapper` | `tenants/new/page.tsx` |
| `input-label` | `tenants/new/page.tsx` |
| `container-custom` | `platform/page.tsx`, `tenants/new/page.tsx`, `tenants/[id]/page.tsx` |
| `bg-primary` | `[locale]/error.tsx`, `(auth)/error.tsx` |
| `text-primary-foreground` | `[locale]/error.tsx`, `(auth)/error.tsx` |

**Impacto:** Esses elementos renderizam sem estilo. Os botões e cards da seção plataforma não têm aparência visual definida.

### 10.2 Providers vazio
**Severidade:** 🟡 Média

O componente [`Providers`](../src/components/Providers.tsx) é um wrapper vazio que apenas renderiza `<>{children}</>`. Ele é importado no locale layout mas não adiciona nenhum provider real. Pode ser removido para simplificar.

### 10.3 Dois layouts raiz conflitantes
**Severidade:** 🟡 Média

- `src/app/layout.tsx` define `<html lang="pt-BR">` com `<body>`
- `src/app/[locale]/layout.tsx` importa `globals.css` novamente (`import '../globals.css'`)

O CSS é importado duas vezes (no root layout e no locale layout). Além disso, o root layout hardcoda `lang="pt-BR"` enquanto o locale layout recebe o locale como parâmetro mas não atualiza o `<html lang>`.

### 10.4 Dados mock em produção
**Severidade:** 🔴 Alta

Em [`src/app/api/admin/users/route.ts`](../src/app/api/admin/users/route.ts) (linhas 125-157), o bloco `catch` retorna **dados mock** em vez de um erro. Se qualquer exceção ocorrer (ex.: Supabase indisponível), a API retorna usuários fictícios ("Usuário Exemplo 1", "Usuário Exemplo 2") como se fossem reais.

```typescript
// Linha 124-157 — catch retorna mock data
catch {
    const mockItems = [
      { id: 'mock-1', full_name: 'Usuário Exemplo 1', ... },
      { id: 'mock-2', full_name: 'Usuário Exemplo 2', ... },
    ];
    return NextResponse.json({ items: mockItems, ... });
}
```

### 10.5 Variável declarada mas não usada
**Severidade:** 🟢 Baixa

Em [`src/app/[locale]/(platform)/platform/tenants/[id]/page.tsx`](../src/app/[locale]/(platform)/platform/tenants/[id]/page.tsx) (linha 115):
```typescript
const mainDomain = tenant.domains[0]; // declarada mas nunca referenciada
```

### 10.6 Lógica de fallback perigosa em admin-auth
**Severidade:** 🔴 Alta

Em [`src/lib/admin-auth.ts`](../src/lib/admin-auth.ts) (linhas 86-98), quando o usuário não tem linha em `master_security_user` nem em `profiles`, o fallback retorna `role: 'SUPER_ADMIN'`. Isso significa que **qualquer usuário autenticado sem perfil recebe automaticamente o papel de SUPER_ADMIN**.

```typescript
// Linha 87-98 — fallback perigoso
return {
    profile: {
      id: user.id,
      auth_user_id: user.id,
      id_tenant: user.id,  // usa user.id como tenant_id (!)
      role: 'SUPER_ADMIN', // ← PERIGOSO
      ...
    },
    userId: user.id,
};
```

### 10.7 Supabase server client síncrono
**Severidade:** 🟡 Média

Em [`src/lib/supabase/server.ts`](../src/lib/supabase/server.ts) (linha 5), `cookies()` é chamado de forma síncrona. No Next.js 14+, `cookies()` retorna uma Promise e deveria ser `await`-ed. O mesmo ocorre em `admin-auth.ts` que chama `createClient()` sem await.

---

## 11. Imports Quebrados

| Arquivo | Import | Status |
|---------|--------|--------|
| Nenhum import quebrado detectado | — | ✅ |

Todos os imports `@/*` resolvem para arquivos existentes. Os imports de `next`, `react`, `@supabase/*`, `lucide-react` e `next-intl` são dependências instaladas.

---

## 12. Código Morto

### 12.1 Imports não utilizados

| Arquivo | Import não usado | Linha |
|---------|-----------------|-------|
| `src/app/[locale]/admin/users/page.tsx` | `Link` (de `next/link`) | 3 |
| `src/app/[locale]/admin/users/page.tsx` | `Plus` (de `lucide-react`) | 6 |
| `src/app/[locale]/(platform)/platform/tenants/[id]/page.tsx` | `mainDomain` (variável declarada) | 115 |

### 12.2 Funções/exports não utilizados

| Arquivo | Export | Detalhes |
|---------|--------|----------|
| `src/lib/request-utils.ts` | `getRequestBaseUrl()` | Exportado mas nunca importado em nenhum arquivo |
| `src/messages/platform.ts` | `platformMessages`, `PlatformMessageKey` | Exportados mas nunca importados |

### 12.3 Dados mock em catch

| Arquivo | Linhas | Detalhes |
|---------|--------|----------|
| `src/app/api/admin/users/route.ts` | 125-157 | Bloco catch retorna dados mock em vez de erro |

---

## 13. Hooks Não Utilizados

| Hook | Status |
|------|--------|
| — | **Nenhum hook customizado existe.** O diretório `src/hooks/` está vazio. |

---

## 14. Contextos Não Utilizados

| Contexto | Status |
|----------|--------|
| — | **Nenhum contexto customizado existe.** Não há arquivos `*Context.tsx` ou `createContext()` no projeto. |

O único "provider" é o `Providers` wrapper vazio em `src/components/Providers.tsx`.

---

## 15. Problemas de Compilação

### 15.1 Potenciais problemas

| Problema | Arquivo | Detalhes |
|----------|---------|----------|
| `cookies()` síncrono | `src/lib/supabase/server.ts:5` | `cookies()` no Next.js 14 pode precisar de `await`. Pode gerar warning ou erro dependendo da versão exata. |
| CSS classes inexistentes | Vários (seção 10.1) | Não causa erro de build, mas elementos ficam sem estilo |
| Import duplo de `globals.css` | `src/app/layout.tsx` + `src/app/[locale]/layout.tsx` | Pode causar duplicação de estilos |

### 15.2 Variáveis de ambiente necessárias

O build requer as seguintes variáveis (usadas em runtime, não em build time, exceto as `NEXT_PUBLIC_*`):

| Variável | Obrigatória | Usada em |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | `client.ts`, `server.ts`, `admin.ts`, `middleware.ts` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | `client.ts`, `server.ts`, `middleware.ts` |
| `SUPABASE_SERVICE_ROLE_KEY` | Sim (APIs admin) | `admin.ts` |
| `NEXT_PUBLIC_APP_URL` | Opcional | `admin/users/route.ts`, `platform/tenants/route.ts`, `forgot-password/page.tsx` |

---

## Resumo Executivo para Conversão Single-Tenant

### Arquivos/pastas a REMOVER:
1. `src/app/[locale]/(platform)/` — toda a seção de gerenciamento de tenants
2. `src/app/api/platform/` — todas as APIs de plataforma
3. `src/lib/auth/requirePlatformSuperAdmin.ts` — verificação de platform super admin
4. `src/messages/platform.ts` — mensagens não utilizadas
5. `src/lib/request-utils.ts` — função não utilizada
6. `src/hooks/` — diretório vazio
7. `src/lib/tenant/` — diretório vazio
8. `scripts/set-platform-super-admin.mjs` — script de platform admin
9. `scripts/supabase-multi-tenant-rbac.sql` — SQL multi-tenant
10. `scripts/supabase-platform-tenant.sql` — SQL de tenant plataforma

### Arquivos a MODIFICAR:
1. `src/app/api/auth/me/route.ts` — remover `getIsPlatformSuperAdmin()` e campo `is_platform_super_admin`
2. `src/app/[locale]/(auth)/login/page.tsx` — remover lógica de `isPlatformSuperAdmin`, sempre redirecionar para `/admin`
3. `src/app/api/admin/users/route.ts` — remover dados mock do catch (linhas 125-157)
4. `src/lib/admin-auth.ts` — corrigir fallback que dá `SUPER_ADMIN` a qualquer usuário sem perfil
5. `src/app/[locale]/admin/users/page.tsx` — remover imports não usados (`Link`, `Plus`)
6. `src/components/Providers.tsx` — considerar remoção (wrapper vazio)

### Arquivos a MANTER como estão:
1. `src/lib/tenant.ts` — já é single-tenant (retorna `1`)
2. `src/lib/admin-auth.ts` — campo `id_tenant` vem do banco, manter compatibilidade
3. `src/app/[locale]/u/[unitSlug]/` — páginas públicas já usam `getTenantId()`
4. `src/app/api/admin/users/` — filtragem por tenant é segurança, manter
5. `src/middleware.ts` — não tem lógica de tenant
