# PROJECT_REPORT — AgendaFácil Frontend

**Data:** 2026-02-19  
**Versão:** 1.0  
**Modo:** Single-Tenant (após refatoração)

---

## 1. ESTRUTURA DE PASTAS

```
apps/frontend/src/
├── middleware.ts                          ← VAZIO (problema crítico)
├── app/
│   ├── globals.css
│   ├── layout.tsx                         ← Root layout (sem html/body duplicado)
│   ├── page.tsx                           ← Redireciona para /pt-BR/login ✔
│   ├── (auth)/                            ← OBSOLETO — duplicata sem locale
│   │   ├── layout.tsx                     ← OBSOLETO (5470 chars, duplicata)
│   │   ├── login/page.tsx                 ← OBSOLETO (só redireciona)
│   │   └── reset-password/page.tsx        ← OBSOLETO (10603 chars, duplicata)
│   ├── [locale]/
│   │   ├── error.tsx                      ← OK
│   │   ├── layout.tsx                     ← OK (usa next-intl)
│   │   ├── tenant-not-found.tsx           ← OBSOLETO (tenant removido)
│   │   ├── (auth)/
│   │   │   ├── error.tsx                  ← OK
│   │   │   ├── layout.tsx                 ← OK (layout de auth)
│   │   │   ├── loading.tsx                ← VAZIO (obsoleto)
│   │   │   ├── login/page.tsx             ← OK (tela de login principal)
│   │   │   ├── forgot-password/page.tsx   ← OK
│   │   │   └── reset-password/page.tsx    ← OK
│   │   ├── (admin)/                       ← OBSOLETO — pastas vazias sem page.tsx
│   │   │   └── admin/
│   │   │       ├── bookings/              ← VAZIO
│   │   │       ├── settings/              ← VAZIO
│   │   │       ├── units/                 ← VAZIO
│   │   │       └── users/                 ← VAZIO
│   │   ├── (platform)/
│   │   │   └── platform/
│   │   │       ├── layout.tsx             ← Usa tenant (master_tenant) — PROBLEMA
│   │   │       ├── loading.tsx            ← OK
│   │   │       ├── page.tsx               ← Lista tenants — PROBLEMA
│   │   │       ├── PlatformLayoutClient.tsx ← OK
│   │   │       ├── RedirectToAdmin.tsx    ← OK
│   │   │       └── tenants/
│   │   │           ├── [id]/page.tsx      ← Gerencia tenant — PROBLEMA
│   │   │           └── new/page.tsx       ← Cria tenant — PROBLEMA
│   │   ├── admin/
│   │   │   ├── AdminLayoutClient.tsx      ← OK
│   │   │   ├── layout.tsx                 ← OK
│   │   │   ├── loading.tsx                ← OK
│   │   │   ├── page.tsx                   ← OK
│   │   │   ├── bookings/page.tsx          ← OK (placeholder)
│   │   │   ├── settings/page.tsx          ← OK (placeholder)
│   │   │   ├── units/page.tsx             ← OK (placeholder)
│   │   │   └── users/page.tsx             ← OK
│   │   ├── org/[tenantSlug]/              ← OBSOLETO — rotas de tenant
│   │   │   ├── (auth)/login/              ← VAZIO
│   │   │   └── (tenant)/admin/            ← VAZIO (bookings, settings, units, users)
│   │   └── u/[unitSlug]/
│   │       ├── page.tsx                   ← USA resolveTenant() — PROBLEMA
│   │       └── agendar/page.tsx           ← USA resolveTenant() — PROBLEMA
│   ├── admin/                             ← OBSOLETO — pastas vazias sem page.tsx
│   │   ├── bookings/
│   │   ├── settings/
│   │   ├── units/
│   │   └── users/
│   ├── api/
│   │   ├── admin/users/route.ts           ← OK (usa id_tenant do profile)
│   │   ├── admin/users/[userId]/route.ts  ← OK
│   │   ├── admin/users/[userId]/resend-invite/route.ts ← OK
│   │   ├── auth/me/route.ts               ← OK
│   │   ├── platform/tenants/route.ts      ← Gerencia tenants — PROBLEMA
│   │   ├── platform/tenants/[id]/route.ts ← Gerencia tenants — PROBLEMA
│   │   └── platform/tenants/[id]/resend-invite/route.ts ← PROBLEMA
│   ├── auth/callback/route.ts             ← OK
│   ├── booking/                           ← VAZIO
│   ├── dashboard/page.tsx                 ← OBSOLETO (duplicata de admin)
│   ├── login/layout.tsx                   ← OBSOLETO (5470 chars, duplicata)
│   ├── my-bookings/                       ← VAZIO
│   ├── operator/                          ← VAZIO
│   ├── platform/tenants/                  ← VAZIO
│   ├── register/                          ← VAZIO
│   ├── services/                          ← VAZIO
│   └── u/[unitSlug]/agendar/              ← VAZIO
├── components/
│   ├── Providers.tsx                      ← OK (wrapper vazio)
│   └── admin/AdminSidebar.tsx             ← OK
├── config/
│   └── locale.ts                          ← OK (DEFAULT_LOCALE = 'pt-BR')
├── hooks/                                 ← VAZIO
├── lib/
│   ├── admin-auth.ts                      ← OK (usa id_tenant do Supabase)
│   ├── request-utils.ts                   ← OK
│   ├── auth/requirePlatformSuperAdmin.ts  ← USA master_tenant — PROBLEMA
│   ├── supabase/
│   │   ├── admin.ts                       ← OK
│   │   ├── client.ts                      ← OK
│   │   └── server.ts                      ← OK
│   └── tenant/
│       ├── resolveTenant.ts               ← OBSOLETO — lógica de tenant
│       ├── resolveTenantBySlug.ts         ← VAZIO
│       └── types.ts                       ← OBSOLETO — tipos de tenant
└── messages/
    └── platform.ts                        ← Mensagens de tenant — OBSOLETO
```

---

## 2. ROTAS EXISTENTES

### Rotas Ativas (com page.tsx)
| Rota | Arquivo | Status |
|------|---------|--------|
| `/` | `app/page.tsx` | ✔ Redireciona para `/pt-BR/login` |
| `/[locale]/login` | `app/[locale]/(auth)/login/page.tsx` | ✔ Tela de login |
| `/[locale]/forgot-password` | `app/[locale]/(auth)/forgot-password/page.tsx` | ✔ |
| `/[locale]/reset-password` | `app/[locale]/(auth)/reset-password/page.tsx` | ✔ |
| `/[locale]/admin` | `app/[locale]/admin/page.tsx` | ✔ Dashboard admin |
| `/[locale]/admin/users` | `app/[locale]/admin/users/page.tsx` | ✔ |
| `/[locale]/admin/bookings` | `app/[locale]/admin/bookings/page.tsx` | ✔ Placeholder |
| `/[locale]/admin/settings` | `app/[locale]/admin/settings/page.tsx` | ✔ Placeholder |
| `/[locale]/admin/units` | `app/[locale]/admin/units/page.tsx` | ✔ Placeholder |
| `/[locale]/platform` | `app/[locale]/(platform)/platform/page.tsx` | ⚠ Usa tenant |
| `/[locale]/platform/tenants/new` | `app/[locale]/(platform)/platform/tenants/new/page.tsx` | ⚠ Cria tenant |
| `/[locale]/platform/tenants/[id]` | `app/[locale]/(platform)/platform/tenants/[id]/page.tsx` | ⚠ Gerencia tenant |
| `/[locale]/u/[unitSlug]` | `app/[locale]/u/[unitSlug]/page.tsx` | ⚠ Usa resolveTenant() |
| `/[locale]/u/[unitSlug]/agendar` | `app/[locale]/u/[unitSlug]/agendar/page.tsx` | ⚠ Usa resolveTenant() |
| `/dashboard` | `app/dashboard/page.tsx` | ⚠ OBSOLETO |

### Rotas de API
| Rota | Arquivo | Status |
|------|---------|--------|
| `GET/POST /api/admin/users` | `app/api/admin/users/route.ts` | ✔ |
| `GET/PATCH/DELETE /api/admin/users/[userId]` | `app/api/admin/users/[userId]/route.ts` | ✔ |
| `POST /api/admin/users/[userId]/resend-invite` | `app/api/admin/users/[userId]/resend-invite/route.ts` | ✔ |
| `GET /api/auth/me` | `app/api/auth/me/route.ts` | ✔ |
| `GET/POST /api/platform/tenants` | `app/api/platform/tenants/route.ts` | ⚠ Gerencia tenants |
| `GET/PATCH /api/platform/tenants/[id]` | `app/api/platform/tenants/[id]/route.ts` | ⚠ Gerencia tenants |
| `POST /api/platform/tenants/[id]/resend-invite` | `app/api/platform/tenants/[id]/resend-invite/route.ts` | ⚠ Gerencia tenants |
| `GET /auth/callback` | `app/auth/callback/route.ts` | ✔ |

---

## 3. COMPONENTES PRINCIPAIS

| Componente | Arquivo | Status |
|-----------|---------|--------|
| `Providers` | `components/Providers.tsx` | ✔ Wrapper vazio |
| `AdminSidebar` | `components/admin/AdminSidebar.tsx` | ✔ |
| `AdminLayoutClient` | `app/[locale]/admin/AdminLayoutClient.tsx` | ✔ |
| `PlatformLayoutClient` | `app/[locale]/(platform)/platform/PlatformLayoutClient.tsx` | ✔ |
| `RedirectToAdmin` | `app/[locale]/(platform)/platform/RedirectToAdmin.tsx` | ✔ |
| `TenantNotFoundContent` | `app/[locale]/tenant-not-found.tsx` | ⚠ OBSOLETO |

---

## 4. PROVIDERS ATIVOS

| Provider | Arquivo | Status |
|---------|---------|--------|
| `NextIntlClientProvider` | `app/[locale]/layout.tsx` | ✔ Ativo |
| `Providers` (wrapper) | `components/Providers.tsx` | ✔ Ativo (vazio) |

**Não há TenantProvider, TenantContext ou useTenant no projeto.**

---

## 5. MIDDLEWARE

**Arquivo:** `src/middleware.ts`  
**Status:** ⛔ VAZIO — 0 bytes  
**Problema crítico:** Sem middleware, não há:
- Detecção de locale
- Redirecionamento de `/` para `/pt-BR`
- Proteção de rotas autenticadas
- Refresh de sessão Supabase

---

## 6. CONFIGURAÇÃO DE LOCALE

| Arquivo | Conteúdo | Status |
|---------|---------|--------|
| `config/locale.ts` | `DEFAULT_LOCALE = 'pt-BR'` | ✔ |
| `app/[locale]/layout.tsx` | `NextIntlClientProvider` com `getMessages()` | ✔ |
| `package.json` | `next-intl: ^3.26.0` | ✔ |
| `next.config.js` | Sem configuração de i18n | ⚠ Falta plugin next-intl |

**Problema:** `next.config.js` não usa `createNextIntlPlugin` do next-intl, o que pode causar erros com `getMessages()`.

---

## 7. CÓDIGO RELACIONADO A TENANT

### Arquivos com lógica de tenant:

| Arquivo | Tipo de uso | Ação |
|---------|------------|------|
| `lib/tenant/resolveTenant.ts` | Resolve tenant por host (Supabase) | REMOVER |
| `lib/tenant/resolveTenantBySlug.ts` | Vazio | REMOVER |
| `lib/tenant/types.ts` | Tipos ResolvedTenant, TenantBrand | REMOVER |
| `lib/auth/requirePlatformSuperAdmin.ts` | Consulta `master_tenant.is_platform` | MANTER (plataforma) |
| `app/[locale]/tenant-not-found.tsx` | Página "tenant não encontrado" | REMOVER |
| `app/[locale]/u/[unitSlug]/page.tsx` | Usa `resolveTenant()` | CORRIGIR |
| `app/[locale]/u/[unitSlug]/agendar/page.tsx` | Usa `resolveTenant()` | CORRIGIR |
| `app/[locale]/org/[tenantSlug]/` | Rotas de tenant | REMOVER |
| `messages/platform.ts` | Mensagens com "tenants" | MANTER (plataforma) |

---

## 8. DEPENDÊNCIAS NÃO UTILIZADAS

| Dependência | Status |
|------------|--------|
| `next-intl` | ✔ Usada em `[locale]/layout.tsx` |
| `@supabase/ssr` | ✔ Usada em client/server |
| `@supabase/supabase-js` | ✔ Usada em admin.ts |
| `lucide-react` | ✔ Usada em vários componentes |
| `next` | ✔ Framework |
| `react` / `react-dom` | ✔ |
| `rimraf` | ✔ Usado em `dev:clean` |

**Nenhuma dependência claramente não utilizada.** Todas as dependências listadas têm uso.

---

## 9. ARQUIVOS OBSOLETOS OU DUPLICADOS

### Pastas completamente vazias (sem page.tsx):
- `app/admin/bookings/`
- `app/admin/settings/`
- `app/admin/units/`
- `app/admin/users/`
- `app/booking/`
- `app/my-bookings/`
- `app/operator/`
- `app/platform/tenants/[id]/`
- `app/platform/tenants/new/`
- `app/register/`
- `app/services/`
- `app/u/[unitSlug]/agendar/`
- `app/[locale]/(admin)/admin/bookings/`
- `app/[locale]/(admin)/admin/settings/`
- `app/[locale]/(admin)/admin/units/`
- `app/[locale]/(admin)/admin/users/`
- `app/[locale]/org/[tenantSlug]/(auth)/login/`
- `app/[locale]/org/[tenantSlug]/(tenant)/admin/bookings/`
- `app/[locale]/org/[tenantSlug]/(tenant)/admin/settings/`
- `app/[locale]/org/[tenantSlug]/(tenant)/admin/units/`
- `app/[locale]/org/[tenantSlug]/(tenant)/admin/users/`
- `hooks/` (diretório vazio)

### Arquivos duplicados/obsoletos:
- `app/(auth)/layout.tsx` — duplicata de `app/[locale]/(auth)/layout.tsx`
- `app/(auth)/login/page.tsx` — só redireciona, obsoleto
- `app/(auth)/reset-password/page.tsx` — duplicata de `app/[locale]/(auth)/reset-password/page.tsx`
- `app/login/layout.tsx` — duplicata de `app/(auth)/layout.tsx`
- `app/dashboard/page.tsx` — obsoleto, substituído por `/[locale]/admin`
- `app/[locale]/tenant-not-found.tsx` — obsoleto (tenant removido)
- `app/[locale]/(auth)/loading.tsx` — vazio
- `lib/tenant/resolveTenant.ts` — obsoleto
- `lib/tenant/resolveTenantBySlug.ts` — vazio
- `lib/tenant/types.ts` — obsoleto

---

## 10. POSSÍVEIS ERROS ARQUITETURAIS

### 🔴 Crítico
1. **Middleware vazio** — Sem middleware, o locale não é detectado e não há redirecionamento automático. Acessar `/` sem middleware pode causar loop ou 404.
2. **`next.config.js` sem plugin next-intl** — `getMessages()` pode falhar sem `createNextIntlPlugin`.
3. **Conflito de layouts** — Existem dois `app/layout.tsx` e `app/[locale]/layout.tsx`. O root layout não tem `<html>` com locale dinâmico.

### 🟡 Médio
4. **`resolveTenant()` em páginas públicas** — `u/[unitSlug]/page.tsx` e `agendar/page.tsx` chamam `resolveTenant()` que faz query no Supabase por host. Em modo single-tenant, isso sempre retornará `null` (sem registro em `master_tenant_domain`), causando `notFound()`.
5. **Rotas `org/[tenantSlug]`** — Pastas vazias que podem confundir o roteador do Next.js.
6. **`app/[locale]/layout.tsx` importa `../globals.css`** — Caminho relativo pode quebrar dependendo da estrutura.

### 🟢 Baixo
7. **`app/dashboard/page.tsx`** — Página obsoleta que ainda existe e pode ser acessada.
8. **Scripts SQL em `scripts/`** — Contêm lógica multi-tenant que não é mais necessária no frontend.

---

## 11. IMPORTS QUEBRADOS

| Arquivo | Import problemático | Motivo |
|---------|-------------------|--------|
| `app/[locale]/u/[unitSlug]/page.tsx` | `import { resolveTenant } from '@/lib/tenant/resolveTenant'` | Após remoção de tenant |
| `app/[locale]/u/[unitSlug]/agendar/page.tsx` | `import { resolveTenant } from '@/lib/tenant/resolveTenant'` | Após remoção de tenant |

---

## 12. CÓDIGO MORTO

| Arquivo | Código morto |
|---------|-------------|
| `app/[locale]/tenant-not-found.tsx` | Componente nunca importado/usado |
| `lib/tenant/resolveTenantBySlug.ts` | Arquivo vazio |
| `messages/platform.ts` | `platformMessages` — não usado em nenhum componente (hardcoded) |
| `app/(auth)/reset-password/page.tsx` | Duplicata nunca acessada (sem locale) |
| `app/login/layout.tsx` | Layout nunca usado (sem page.tsx) |

---

## 13. HOOKS NÃO UTILIZADOS

**Diretório `hooks/` está vazio.** Nenhum hook customizado existe no projeto.

---

## 14. CONTEXTOS NÃO UTILIZADOS

**Não há Context API customizado no projeto.** O único provider é `NextIntlClientProvider` (next-intl).

---

## 15. PROBLEMAS DE COMPILAÇÃO

### Problemas que impedem compilação:

1. **`middleware.ts` vazio** — Não causa erro de compilação, mas causa falha em runtime (sem locale detection).

2. **`next.config.js` sem `createNextIntlPlugin`** — `getMessages()` em `app/[locale]/layout.tsx` pode lançar erro:
   ```
   Error: No intl messages found for locale "pt-BR"
   ```

3. **`app/[locale]/layout.tsx` importa `../globals.css`** — Caminho relativo `../globals.css` aponta para `app/globals.css`. Funciona, mas é frágil.

4. **`lib/supabase/server.ts`** — `cookies()` é chamado de forma síncrona (sem `await`). No Next.js 14, isso pode gerar warning. No Next.js 15, é obrigatório usar `await cookies()`.

5. **Rotas `org/[tenantSlug]`** — Pastas vazias sem `page.tsx` não causam erro de compilação, mas são lixo arquitetural.

---

## RESUMO DAS AÇÕES NECESSÁRIAS

### Para funcionar corretamente:
1. ✅ Criar `middleware.ts` com detecção de locale
2. ✅ Corrigir `next.config.js` para usar `createNextIntlPlugin` OU remover `getMessages()` do layout
3. ✅ Remover `lib/tenant/` completamente
4. ✅ Criar `lib/tenant.ts` com `getTenantId() { return 1 }`
5. ✅ Corrigir `u/[unitSlug]/page.tsx` e `agendar/page.tsx` para não usar `resolveTenant()`
6. ✅ Remover pastas vazias e arquivos obsoletos
7. ✅ Garantir que `/pt-BR/login` carrega corretamente

---

*Relatório gerado automaticamente pela análise do projeto AgendaFácil Frontend.*
