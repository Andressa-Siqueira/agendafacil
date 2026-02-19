-- =============================================================================
-- PASSO 1 — Banco (Supabase) "Plataforma"
-- Tenant plataforma + funções helper + policies para SUPER_ADMIN plataforma.
-- Executar no SQL Editor do Supabase (na ordem).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1.1 Alterar master_tenant: coluna is_platform
-- -----------------------------------------------------------------------------
ALTER TABLE public.master_tenant
  ADD COLUMN IF NOT EXISTS is_platform boolean NOT NULL DEFAULT false;

-- -----------------------------------------------------------------------------
-- 1.2 Inserir tenant plataforma (executar uma vez; ignorar se já existir)
-- -----------------------------------------------------------------------------
INSERT INTO public.master_tenant (name, slug, default_locale, supported_locales, is_platform)
VALUES (
  'AgendaFácil Platform',
  'platform',
  'pt-BR',
  ARRAY['pt-BR', 'en-US'],
  true
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  default_locale = EXCLUDED.default_locale,
  supported_locales = EXCLUDED.supported_locales,
  is_platform = true;

-- Garantir que o tenant platform tem is_platform = true (caso já existia)
UPDATE public.master_tenant SET is_platform = true WHERE slug = 'platform';

-- -----------------------------------------------------------------------------
-- 1.4 Funções helper (schema app)
-- -----------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS app;

-- id do tenant do usuário atual (auth.uid() -> master_security_user.id_tenant)
CREATE OR REPLACE FUNCTION app.fn_current_tenant_id()
RETURNS BIGINT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id_tenant FROM public.master_security_user WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

-- código do role do usuário atual (ex: 'ADMIN', 'SUPER_ADMIN', 'OPERATOR')
CREATE OR REPLACE FUNCTION app.fn_current_role_code()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.code
  FROM public.master_security_user m
  JOIN public.ref_security_user_role r ON r.id = m.id_user_role
  WHERE m.auth_user_id = auth.uid()
  LIMIT 1;
$$;

-- true se o usuário atual é SUPER_ADMIN do tenant plataforma (is_platform = true)
CREATE OR REPLACE FUNCTION app.fn_is_platform_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.master_security_user msu
    JOIN public.ref_security_user_role r ON r.id = msu.id_user_role
    JOIN public.master_tenant t ON t.id = msu.id_tenant
    WHERE msu.auth_user_id = auth.uid()
      AND r.code = 'SUPER_ADMIN'
      AND t.is_platform = true
  );
$$;

-- -----------------------------------------------------------------------------
-- 1.5 Policies: master_tenant
-- SELECT: platform super admin OU admin lendo próprio tenant OU leitura para
--         resolução por domínio (tenant com domínio ativo).
-- INSERT/UPDATE: somente platform super admin.
-- -----------------------------------------------------------------------------
ALTER TABLE public.master_tenant ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read tenant for domain resolution" ON public.master_tenant;

-- Leitura para resolução de tenant por host (anon): apenas tenants com domínio ativo
CREATE POLICY "Public can read tenant for domain resolution"
  ON public.master_tenant FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.master_tenant_domain d
      WHERE d.id_tenant = master_tenant.id AND d.is_active = true
    )
  );

-- Platform super admin: gerir todos os tenants (SELECT/INSERT/UPDATE)
DROP POLICY IF EXISTS "Platform super admin can manage tenants" ON public.master_tenant;
CREATE POLICY "Platform super admin can manage tenants"
  ON public.master_tenant FOR ALL
  USING (app.fn_is_platform_super_admin())
  WITH CHECK (app.fn_is_platform_super_admin());

-- Tenant admin pode ler o próprio tenant
DROP POLICY IF EXISTS "Tenant admin can read own tenant" ON public.master_tenant;
CREATE POLICY "Tenant admin can read own tenant"
  ON public.master_tenant FOR SELECT
  USING (id = app.fn_current_tenant_id());

-- -----------------------------------------------------------------------------
-- 1.5 Policies: master_tenant_domain
-- SELECT: público para domínios ativos (já existe "Public can read active domains").
-- INSERT/UPDATE/DELETE: somente platform super admin.
-- -----------------------------------------------------------------------------
ALTER TABLE public.master_tenant_domain ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Platform super admin can manage domains" ON public.master_tenant_domain;
CREATE POLICY "Platform super admin can manage domains"
  ON public.master_tenant_domain FOR ALL
  USING (app.fn_is_platform_super_admin())
  WITH CHECK (app.fn_is_platform_super_admin());

-- SELECT público para domínios ativos (resolução por host sem login)
DROP POLICY IF EXISTS "Public can read active domains" ON public.master_tenant_domain;
CREATE POLICY "Public can read active domains"
  ON public.master_tenant_domain FOR SELECT
  USING (is_active = true);

-- =============================================================================
-- CHECKLIST: Criar usuário SUPER_ADMIN da plataforma
-- =============================================================================
-- 1. No Supabase Auth: criar usuário (Dashboard > Authentication > Users > Add user)
--    ou usar script: node scripts/create-user-with-password.mjs com:
--    ID_TENANT=<id do tenant platform>  (SELECT id FROM master_tenant WHERE slug = 'platform')
--    CREATE_EMAIL=seu@email.com
--    CREATE_NAME=Seu Nome
--    CREATE_ROLE=SUPER_ADMIN
--
-- 2. Ou via SQL (após criar o user no Auth e obter auth.uid ou o UUID):
--    INSERT INTO master_security_user (auth_user_id, id_tenant, id_user_role, full_name, email)
--    SELECT '<uuid-do-auth-user>', t.id, r.id, 'Nome', 'email@exemplo.com'
--    FROM master_tenant t, ref_security_user_role r
--    WHERE t.slug = 'platform' AND r.code = 'SUPER_ADMIN';
-- =============================================================================
