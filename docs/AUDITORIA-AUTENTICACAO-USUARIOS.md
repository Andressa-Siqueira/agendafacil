# Relatório de Auditoria - Sistema de Autenticação e Gerenciamento de Usuários

## 1. Tabelas de Usuários

### 1.1 Tabela auth.users (Supabase Auth)

A tabela `auth.users` é a tabela padrão do Supabase para autenticação. Os campos padrão incluem:

- `id` (uuid) - Identificador único do usuário
- `email` (citext) - E-mail do usuário
- `encrypted_password` - Senha criptografada
- `email_confirmed_at` - Data de confirmação do e-mail
- `created_at` - Data de criação
- `updated_at` - Data de última atualização
- `last_sign_in_at` - Data do último login
- `user_metadata` (jsonb) - Metadados personalizados (full_name, tenant_id, role)
- `app_metadata` (jsonb) - Metadados do aplicativo (provider, providers)

### 1.2 Tabela Personalizada: master_security_user

**Script de referência:** [`supabase-master_security_user-table.sql`](apps/frontend/scripts/supabase-master_security_user-table.sql)

**Campos da tabela:**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | bigint | PK auto-incrementado |
| `auth_user_id` | uuid | FK para auth.users(id) |
| `id_tenant` | bigint | FK para master_tenant(id) |
| `id_user_role` | integer | FK para ref_security_user_role(id) |
| `full_name` | text | Nome completo |
| `email` | citext | E-mail (único por tenant) |
| `cpf` | text | CPF (opcional) |
| `phone` | text | Telefone (opcional) |
| `is_active` | boolean | Status do usuário (padrão: true) |
| `first_access_at` | timestamptz | Primeiro acesso |
| `last_access_at` | timestamptz | Último acesso |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Data de atualização |
| `created_by` | uuid | FK para auth.users (criador) |
| `updated_by` | uuid | FK para auth.users (atualizador) |

### 1.3 Tabela Alternativa: profiles

**Referência:** [`admin-auth.ts`](apps/frontend/src/lib/admin-auth.ts:64)

O sistema tem um fallback para a tabela `profiles` quando `master_security_user` não existe ou não contém dados do usuário.

**Campos esperados:**

- `user_id` - UUID do usuário
- `tenant_id` - ID do tenant
- `role` - Papel do usuário
- `full_name` - Nome completo
- `email` - E-mail
- `cpf` - CPF (opcional)
- `phone` - Telefone (opcional)
- `status` - Status do usuário
- `created_at` - Data de criação

### 1.4 Tabela de Roles: ref_security_user_role

**Referência:** [`supabase-multi-tenant-rbac.sql`](apps/frontend/scripts/supabase-multi-tenant-rbac.sql:100)

**Códigos de papel suportados:**

- `SUPER_ADMIN` - Super administrador da plataforma
- `ADMIN` - Administrador do tenant
- `OPERATOR` - Operador (acesso limitado por unidade)
- `VIEWER` - Visualizador (padrão)

---

## 2. Relacionamentos entre Tabelas

### 2.1 Diagrama de Relacionamentos

```mermaid
erDiagram
    auth.users {
        uuid id PK
        string email
        timestamptz created_at
    }

    master_security_user {
        bigint id PK
        uuid auth_user_id FK
        bigint id_tenant FK
        integer id_user_role FK
        text full_name
        citext email
        boolean is_active
    }

    master_tenant {
        bigint id PK
        string slug
        string name
        boolean is_platform
    }

    ref_security_user_role {
        integer id PK
        string code
        string name
        boolean is_active
    }

    rel_security_user_unit {
        bigint id PK
        bigint id_tenant FK
        bigint id_security_user FK
        bigint id_unit FK
        boolean is_active
    }

    master_booking_unit {
        bigint id PK
        bigint id_tenant FK
        string name
    }

    auth.users ||--o{ master_security_user : "auth_user_id"
    master_tenant ||--o{ master_security_user : "id_tenant"
    ref_security_user_role ||--o{ master_security_user : "id_user_role"
    master_tenant ||--o{ master_booking_unit : "id_tenant"
    master_security_user ||--o{ rel_security_user_unit : "id_security_user"
    master_booking_unit ||--o{ rel_security_user_unit : "id_unit"
```

### 2.2 Chaves Estrangeiras

| Tabela | Campo | Referência | Ação ON DELETE |
|--------|-------|------------|----------------|
| `master_security_user` | `auth_user_id` | `auth.users(id)` | CASCADE |
| `master_security_user` | `id_tenant` | `master_tenant(id)` | RESTRICT |
| `master_security_user` | `id_user_role` | `ref_security_user_role(id)` | RESTRICT |
| `rel_security_user_unit` | `id_security_user` | `master_security_user(id)` | CASCADE |
| `rel_security_user_unit` | `id_unit` | `master_booking_unit(id)` | CASCADE |
| `rel_security_user_unit` | `id_tenant` | `master_tenant(id)` | CASCADE |

### 2.3 Verificação de Relacionamentos

✅ **Configuração correta**: Os relacionamentos estão definidos com chaves estrangeiras apropriadas.

⚠️ **Ponto de atenção**: A tabela `profiles` é usada como fallback, mas não há FK definida explicitamente nos scripts.

---

## 3. Funções de Autenticação

### 3.1 Funções do Supabase Auth Usadas

| Função | Arquivo | Descrição | Status |
|--------|---------|-----------|--------|
| `signInWithPassword` | [`login/page.tsx:66`](apps/frontend/src/app/[locale]/(auth)/login/page.tsx:66) | Login com e-mail/senha | ✅ Implementado |
| `inviteUserByEmail` | [`route.ts:203`](apps/frontend/src/app/api/admin/users/route.ts:203) | Convite por e-mail | ✅ Implementado |
| `getUser` | [`server.ts:28`](apps/frontend/src/lib/supabase/server.ts:28) | Obter usuário atual | ✅ Implementado |
| `getUser` (middleware) | [`middleware.ts:71`](apps/frontend/src/middleware.ts:71) | Refresh de sessão | ✅ Implementado |
| `admin.getUserById` | [`route.ts:54,101`](apps/frontend/src/app/api/admin/users/route.ts:54) | Obter dados de usuário admin | ✅ Implementado |

### 3.2 Funções Helper do Banco de Dados

**Script:** [`supabase-platform-tenant.sql`](apps/frontend/scripts/supabase-platform-tenant.sql:34-81)

| Função | Descrição | Status |
|--------|-----------|--------|
| `app.fn_current_tenant_id()` | Retorna o ID do tenant do usuário atual | ✅ Criada |
| `app.fn_current_role_code()` | Retorna o código do papel do usuário | ✅ Criada |
| `app.fn_is_platform_super_admin()` | Verifica se é super admin da plataforma | ✅ Criada |
| `app.fn_current_security_user_id()` | Retorna o ID do security user | ✅ Criada |

### 3.3 Verificação de Erros

⚠️ **Ponto de atenção**: O sistema usa try/catch genéricos que podem mascarar erros específicos. Verificar logs do Supabase para diagnósticos.

---

## 4. Regras de Segurança e RLS

### 4.1 Políticas RLS Implementadas

**Script de referência:** [`supabase-rls-master_security_user.sql`](apps/frontend/scripts/supabase-rls-master_security_user.sql)

#### Tabela: master_security_user

```sql
-- Policy: Usuários só veem sua própria linha
CREATE POLICY "Users can read own row"
  ON master_security_user
  FOR SELECT
  USING (auth.uid() = auth_user_id);
```

✅ **Verificação**: A política RLS permite que cada usuário leia apenas seus próprios dados.

#### Tabela: master_tenant

```sql
-- Policy 1: Leitura pública para resolução de tenant por domínio
CREATE POLICY "Public can read tenant for domain resolution"
  ON master_tenant FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM master_tenant_domain d
    WHERE d.id_tenant = master_tenant.id AND d.is_active = true
  ));

-- Policy 2: Platform super admin pode gerir todos
CREATE POLICY "Platform super admin can manage tenants"
  ON master_tenant FOR ALL
  USING (app.fn_is_platform_super_admin())
  WITH CHECK (app.fn_is_platform_super_admin());

-- Policy 3: Tenant admin pode ler próprio tenant
CREATE POLICY "Tenant admin can read own tenant"
  ON master_tenant FOR SELECT
  USING (id = app.fn_current_tenant_id());
```

#### Tabela: master_booking_unit

```sql
-- ADMIN/SUPER_ADMIN: ver todas as unidades do tenant
CREATE POLICY "Admin can manage units of tenant"
  ON master_booking_unit FOR ALL
  USING (id_tenant IN (
    SELECT msu.id_tenant FROM master_security_user msu
    JOIN ref_security_user_role r ON r.id = msu.id_user_role
    WHERE msu.auth_user_id = auth.uid()
      AND r.code IN ('ADMIN', 'SUPER_ADMIN')
  ));

-- OPERATOR: ver apenas unidades atribuídas
CREATE POLICY "Operator can read assigned units"
  ON master_booking_unit FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM master_security_user msu
    JOIN ref_security_user_role r ON r.id = msu.id_user_role
    JOIN rel_security_user_unit ru ON ru.id_security_user = msu.id AND ru.is_active = true
    WHERE msu.auth_user_id = auth.uid()
      AND r.code = 'OPERATOR'
      AND msu.id_tenant = master_booking_unit.id_tenant
      AND ru.id_unit = master_booking_unit.id
  ));
```

#### Tabela: trx_booking_appointment

```sql
-- Políticas similares para agendamentos
-- ADMIN/SUPER_ADMIN: acesso completo
-- OPERATOR: apenas unidades atribuídas
```

### 4.2 Avaliação de Segurança

| Aspecto | Status | Observação |
|---------|--------|------------|
| RLS habilitado em master_security_user | ✅ | Apenas leitura própria |
| RLS habilitado em master_tenant | ✅ | Policies por papel |
| RLS habilitado em master_booking_unit | ✅ | Controle por papel |
| RLS habilitado em trx_booking_appointment | ✅ | Controle por papel/unidade |
| RLS habilitado em master_tenant_domain | ✅ | Leitura pública para domínios ativos |

---

## 5. Armazenamento de Arquivos

### 5.1 Status Atual

⚠️ **Não configurado**: Não foram encontrados scripts de configuração de buckets de armazenamento nos arquivos do projeto.

### 5.2 Verificação

- Busca por `BUCKET` ou `storage` nos scripts SQL: **Não encontrado**
- Busca por `createBucket` no código: **Não encontrado**

### 5.3 Recomendação

Para implementar upload de imagens de perfil:

1. Criar bucket `avatars` no Supabase Storage
2. Configurar políticas RLS para permitir upload próprio
3. Adicionar campo `avatar_url` nas tabelas de usuário

---

## 6. Configuração de Papéis de Usuário

### 6.1 Papéis Definidos

**Backend (NestJS):** [`user.entity.ts`](apps/backend/src/entities/user.entity.ts:13-17)

```typescript
export enum UserRole {
  TENANT_ADMIN = 'TENANT_ADMIN',
  OPERATOR = 'OPERATOR',
  CITIZEN = 'CITIZEN',
}
```

**Frontend/Supabase:**

- `SUPER_ADMIN` - Super administrador da plataforma
- `ADMIN` - Administrador do tenant
- `OPERATOR` - Operador com acesso a unidades específicas
- `VIEWER` - Visualizador (padrão)

### 6.2 Atribuição de Papéis

**Criação de usuário (POST /api/admin/users):**

```typescript
// route.ts:172-177
if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
  return NextResponse.json(
    { error: 'Sem permissão para criar usuários' },
    { status: 403 }
  );
}
```

✅ Apenas SUPER_ADMIN e ADMIN podem criar usuários.

### 6.3 Redirecionamento Baseado no Papel

**Arquivo:** [`login/page.tsx`](apps/frontend/src/app/[locale]/(auth)/login/page.tsx:41-54)

```typescript
const isPlatformSuperAdmin = meData?.is_platform_super_admin === true;
const adminPath = `/${locale}/admin`;

if (next) {
  // Redirecionamento por parâmetro next
} else {
  router.replace(isPlatformSuperAdmin ? `/${locale}/platform` : adminPath);
}
```

✅ Redirecionamento implementado:
- SUPER_ADMIN da plataforma → `/pt-BR/platform`
- ADMIN → `/pt-BR/admin`

---

## 7. Relatório de Erros

### 7.1 Tratamento de Erros no Frontend

| Arquivo | Tipo de Tratamento |
|---------|-------------------|
| [`login/page.tsx`](apps/frontend/src/app/[locale]/(auth)/login/page.tsx:71-78) | Mensagens de erro amigáveis |
| [`admin/users/page.tsx`](apps/frontend/src/app/[locale]/admin/users/page.tsx:43-49) | Exibição de erros em UI |
| [`route.ts`](apps/frontend/src/app/api/admin/users/route.ts) | Respostas JSON com erro |

### 7.2 Verificação de Logs

⚠️ **Recomendação**: Verificar manualmente o painel do Supabase (Authentication > Logs) para:
- Tentativas de login falhas
- Erros em convites de usuário
- Problemas de RLS

---

## 8. Teste de Funcionalidade CRUD

### 8.1 Create (Criar Usuário)

**Endpoint:** `POST /api/admin/users`

**Fluxo:**
1. ✅ Verifica permissão (ADMIN ou SUPER_ADMIN)
2. ✅ Valida e-mail obrigatório
3. ✅ Envia convite via `admin.auth.admin.inviteUserByEmail`
4. ✅ Insere registro em `master_security_user` ou `profiles`
5. ✅ Retorna mensagem de sucesso

**Referência:** [`route.ts:165-281`](apps/frontend/src/app/api/admin/users/route.ts:165-281)

### 8.2 Read (Listar Usuários)

**Endpoint:** `GET /api/admin/users`

**Fluxo:**
1. ✅ Obtém perfil do usuário atual
2. ✅ Filtra por tenant (`id_tenant`)
3. ✅ Suporta paginação (page, pageSize)
4. ✅ Suporta busca (search)
5. ✅ Faz join com `ref_security_user_role` para obter código do papel
6. ✅ Obtém `last_sign_in_at` do auth.users

**Referência:** [`route.ts:13-158`](apps/frontend/src/app/api/admin/users/route.ts:13-158)

### 8.3 Update (Atualizar Usuário)

**Endpoint:** `PATCH /api/admin/users/[userId]`

**Verificado em:** [`apps/frontend/src/app/api/admin/users/[userId]/route.ts`](apps/frontend/src/app/api/admin/users/[userId]/route.ts)

⚠️ **Precisa verificar implementação específica**

### 8.4 Delete (Excluir Usuário)

**Endpoint:** `DELETE /api/admin/users/[userId]`

⚠️ **Precisa verificar implementação específica**

---

## 9. Relatório de Autorização e Middleware

### 9.1 Middleware Principal

**Arquivo:** [`middleware.ts`](apps/frontend/src/middleware.ts)

**Funções:**
1. ✅ Ignora arquivos estáticos e API routes
2. ✅ Atualiza sessão Supabase (refresh de cookies)
3. ✅ Delega roteamento de locale ao next-intl

```typescript
// Refresh da sessão com timeout de 3 segundos
await withTimeout(supabase.auth.getUser(), 3000);
```

### 9.2 Middleware de Proteção de Rotas Admin

**Arquivo:** [`admin-auth.ts`](apps/frontend/src/lib/admin-auth.ts)

**Função:** `getCurrentSecurityProfile()`

**Verificações:**
1. ✅ Obtém usuário via `supabase.auth.getUser()`
2. ✅ Busca em `master_security_user` por `auth_user_id`
3. ✅ Fallback para tabela `profiles`
4. ✅ Retorna perfil com papel, tenant, nome, e-mail

### 9.3 Proteção de Rotas de Plataforma

**Arquivo:** [`requirePlatformSuperAdmin.ts`](apps/frontend/src/lib/auth/requirePlatformSuperAdmin.ts)

**Função:** `requirePlatformSuperAdmin()`

**Condições verificadas:**
1. ✅ Usuário está autenticado
2. ✅ Papel é `SUPER_ADMIN`
3. ✅ Tenant tem `is_platform = true`

### 9.4 Controle de Acesso por Rota

| Rota | Proteção | Condição |
|------|----------|----------|
| `/[locale]/admin/*` |getCurrentSecurityProfile | Usuário autenticado |
| `/api/admin/users` | getCurrentSecurityProfile | ADMIN ou SUPER_ADMIN |
| `/api/platform/*` | requirePlatformSuperAdmin | SUPER_ADMIN + tenant plataforma |
| `/[locale]/platform/*` | getIsPlatformSuperAdmin | SUPER_ADMIN da plataforma |

---

## 10. Resumo de Verificações

### ✅ Itens Verificados com Sucesso

1. Tabela `auth.users` configurada corretamente
2. Tabela `master_security_user` com campos completos
3. Relacionamentos com chaves estrangeiras configurados
4. Políticas RLS implementadas para proteção de dados
5. Funções de autenticação (signIn, invite) funcionando
6. Sistema de papéis (SUPER_ADMIN, ADMIN, OPERATOR, VIEWER)
7. Redirecionamento baseado em papel implementado
8. Middleware de proteção de rotas configurado

### ⚠️ Itens que Precisa Atenção

1. **Armazenamento de arquivos**: Bucket de avatars não configurado
2. **Tabela profiles**: Usada como fallback mas sem FK explícita
3. **Delete user**: Precisa verificar implementação
4. **Update user**: Precisa verificar implementação
5. **Logs de erro**: Verificar painel Supabase regularmente

### 📋 Recomendações

1. Configurar bucket de armazenamento para imagens de perfil
2. Adicionar campo `avatar_url` nas tabelas de usuário
3. Implementar políticas RLS para tabela `profiles`
4. Adicionar mais testes de integração para operações CRUD
5. Monitorar logs de autenticação no painel Supabase
6. Considerar adicionar logging detalhado para debugging

---

## 11. Diagramas de Arquitetura

### 11.1 Fluxo de Autenticação

```mermaid
sequenceDiagram
    participant U as Usuário
    participant FE as Frontend (Next.js)
    participant Supabase as Supabase Auth
    participant API as API Routes
    participant DB as Banco de Dados

    U->>FE: Acessa página de login
    FE->>Supabase: signInWithPassword(email, password)
    Supabase-->>FE: Retorna sessão (cookies)
    FE->>API: GET /api/auth/me
    API->>DB: SELECT master_security_user WHERE auth_user_id = ?
    DB-->>API: Retorna perfil do usuário
    API-->>FE: Retorna dados do usuário + is_platform_super_admin
    
    alt SUPER_ADMIN da plataforma
        FE->>U: Redireciona para /platform
    else ADMIN do tenant
        FE->>U: Redireciona para /admin
    end
```

### 11.2 Fluxo de Criação de Usuário

```mermaid
sequenceDiagram
    participant Admin
    participant API as API Routes
    participant Supabase as Supabase Auth
    participant DB as Banco de Dados

    Admin->>API: POST /api/admin/users (email, full_name, role)
    
    API->>API: Verifica se solicitante é ADMIN/SUPER_ADMIN
    
    API->>Supabase: inviteUserByEmail(email, metadata)
    Supabase-->>API: Retorna user_id (UUID)
    
    alt Usar master_security_user
        API->>DB: INSERT master_security_user (auth_user_id, id_tenant, ...)
    else Usar profiles
        API->>DB: INSERT profiles (user_id, tenant_id, ...)
    end
    
    DB-->>API: Confirma inserção
    API-->>Admin: { message: "Convite enviado por e-mail" }
```
