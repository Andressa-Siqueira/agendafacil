# Etapa 1 — Auditoria e Plano de Limpeza (Frontend)

**Escopo:** somente `apps/frontend`. Backend/Supabase fora do escopo.  
**Regra:** nenhuma edição nesta etapa; apenas mapeamento e plano.

*(Documento preservado em docs/ após apagar e refazer o frontend do zero.)*

---

## 1. Mapa da estrutura atual

```
apps/frontend/src/
├── app/
│   ├── layout.tsx              # Root: html, body, importa app/globals.css
│   ├── globals.css             # Design System Azul Governo (ÚNICO em uso)
│   └── [locale]/
│       ├── layout.tsx          # html lang, body, NextIntlClientProvider, importa ../globals.css
│       ├── globals.css         # NÃO IMPORTADO — duplicado/concorrente (teal)
│       ├── page.tsx            # Landing
│       ├── (auth)/
│       │   ├── layout.tsx      # Split 50/50, lavanda
│       │   ├── login/page.tsx
│       │   └── register/page.tsx
│       ├── (citizen)/
│       │   ├── layout.tsx      # Header inline (TopBar importado mas NÃO renderizado)
│       │   ├── services/page.tsx
│       │   ├── my-bookings/page.tsx
│       │   ├── profile/page.tsx
│       │   └── booking/
│       │       ├── new/page.tsx
│       │       └── [id]/page.tsx
│       ├── (admin)/
│       │   ├── layout.tsx      # Sidebar + header
│       │   └── admin/
│       │       ├── page.tsx
│       │       ├── services/page.tsx, units, schedules, holidays, users, reports, audit, settings
│       └── (operator)/
│           ├── layout.tsx      # Header inline
│           └── operator/page.tsx
├── components/
│   ├── Providers.tsx
│   └── ui/
│       ├── index.ts            # Barrel
│       ├── Button.tsx, Input.tsx, Card.tsx, Badge.tsx, Modal.tsx, Table.tsx
│       ├── TopBar.tsx          # Usado em nenhum layout (citizen importa e não usa)
│       ├── Sidebar.tsx         # Usado em (admin)/layout
│       ├── Toast.tsx, Stepper.tsx, LoadingSkeleton.tsx, EmptyState.tsx, ErrorState.tsx
├── contexts/
│   └── AuthContext.tsx
├── hooks/
│   └── useApi.ts
├── lib/
│   ├── api.ts                  # Axios + auth
│   └── supabase.ts             # Nunca importado — órfão
├── messages/
│   ├── pt-BR.json
│   └── en-US.json
├── i18n.ts
├── middleware.ts               # next-intl, localePrefix: 'always'
└── navigation.ts               # locales, defaultLocale
```

---

## 2. Problemas listados

### a) Arquivos duplicados / concorrentes

| Item | Detalhe |
|------|--------|
| **Dois globals.css** | `app/globals.css` (carregado por root + [locale]) e `app/[locale]/globals.css` (não importado por ninguém). O segundo define paleta teal (`--primary: #0d9488`) e `.glass`, `.btn-primary` etc. — conflito com Design System único. |
| **Dois layouts raiz** | `app/layout.tsx` e `app/[locale]/layout.tsx` ambos podem emitir `<html>`/`<body>` — em alguns setups next-intl o [locale] não duplica; confirmar que não há HTML aninhado. |

### b) Componentes não usados / mortos

| Item | Detalhe |
|------|--------|
| **TopBar** | Importado em `(citizen)/layout.tsx` mas **nunca renderizado** no JSX; o layout usa header inline. TopBar é componente morto no fluxo cidadão. |
| **supabase.ts** | `lib/supabase.ts` não é importado em nenhum arquivo do `src`. Código órfão. |

### c) Estilos conflitantes (teal vs gov-blue)

| Arquivo | Ocorrências |
|---------|--------------|
| `(admin)/admin/reports/page.tsx` | `text-teal-600` (3x) |
| `(admin)/admin/settings/page.tsx` | `text-teal-600` (2x em checkbox) |
| `(citizen)/profile/page.tsx` | `bg-teal-100`, `text-teal-600` |
| `(citizen)/booking/new/page.tsx` | `border-teal-500`, `bg-teal-50`, `text-teal-500`, `text-teal-700` (várias) |
| `components/ui/Stepper.tsx` | `bg-teal-500`, `ring-teal-100`, `text-teal-700`, `bg-teal-500` |

Design System oficial: **Azul Governo** em `app/globals.css`. Todas as referências a `teal-*` devem ser trocadas por `gov-blue-*` (ou tokens do DS).

### d) Inconsistências de container / padding / layouts

| Item | Detalhe |
|------|--------|
| **Container** | Cidadão/Operator: `container-custom` (definido em globals). Landing e páginas internas (services, operator): `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`. Dois padrões. |
| **Classe .glass** | Usada em `(citizen)/layout.tsx` e `(operator)/layout.tsx`, mas **não existe em `app/globals.css`** (só em `[locale]/globals.css`, que não é carregado). Efeito "glass" não aplicado. |
| **Skip link** | Em `[locale]/layout.tsx`: `<a href="#main-content" className="skip-link">`. Classe `.skip-link` não definida no globals carregado; `id="main-content"` não existe em nenhum `<main>`. |

### e) Rotas e links (locale)

| Item | Detalhe |
|------|--------|
| **Link** | Todo o projeto usa `next/link` com `href="/..."` (ex.: `/login`, `/services`). Com `localePrefix: 'always'`, as rotas reais são `/pt-BR/login`, `/en-US/services`. O next-intl pode reescrever automaticamente em middleware; mesmo assim, boa prática é usar `Link`/`useRouter` do `next-intl` (ou helper com locale) para garantir que links e redirects preservem o locale. |
| **router.push** | Vários `router.push('/')` ou `router.push('/booking/...')` (login, register, citizen/operator/admin layouts, booking/new). Se não usarem o router do next-intl, o redirect pode perder o locale. |
| **Links absolutos** | Ex.: auth layout `href="/manual"`, `href="/terms"`, `href="/privacy"`; login `href="/forgot-password"`; Sidebar `href="/admin"`. Devem considerar locale (ex.: `/${locale}/login` ou Link do next-intl). |

---

## 3–5. Plano de Limpeza (rodadas A–E)

*(Resumo: Rodada A = Design System único; B = links com locale; C = layouts; D = código morto e a11y; E = teal restante. Máx 4 arquivos por rodada.)*

---

## Paleta Azul Governo (gov-blue) para reuso

```js
'gov-blue': {
  50: '#eff6ff',
  100: '#dbeafe',
  200: '#bfdbfe',
  300: '#93c5fd',
  400: '#60a5fa',
  500: '#3b82f6',
  600: '#2563eb',
  700: '#1d4ed8',
  800: '#1e40af',
  900: '#1e3a8a',
}
```
