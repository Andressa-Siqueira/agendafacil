-- =============================================================================
-- Inserir SUPER_ADMIN da plataforma em master_security_user
-- =============================================================================
--
-- COMO EXECUTAR:
-- 1. Abra o Supabase Dashboard do projeto → SQL Editor.
-- 2. Cole todo o conteúdo deste arquivo.
-- 3. (Opcional) Altere o e-mail na linha v_email := '...' se for outro usuário.
-- 4. Clique em Run.
--
-- PRÉ-REQUISITOS:
-- - master_tenant com is_platform = true (tenant "AgendaFácil Platform").
-- - Usuário criado em Authentication (ex.: andressa.vercosa@sasi.com.br).
-- - ref_security_user_role com code = 'SUPER_ADMIN'.
-- - RLS em master_security_user com policy "Users can read own row" (auth_user_id = auth.uid()).
--
-- =============================================================================

DO $$
DECLARE
  v_tenant_platform_id bigint;
  v_role_super_admin_id integer;
  v_auth_user_id uuid;
  v_email text := 'andressa.vercosa@sasi.com.br'; -- altere se necessário
BEGIN
  SELECT id INTO v_tenant_platform_id
  FROM public.master_tenant
  WHERE is_platform = true
  LIMIT 1;

  SELECT id INTO v_role_super_admin_id
  FROM public.ref_security_user_role
  WHERE code = 'SUPER_ADMIN'
  LIMIT 1;

  SELECT id INTO v_auth_user_id
  FROM auth.users
  WHERE email = v_email
  LIMIT 1;

  IF v_tenant_platform_id IS NULL THEN
    RAISE EXCEPTION 'Nenhum tenant com is_platform = true encontrado em master_tenant.';
  END IF;
  IF v_role_super_admin_id IS NULL THEN
    RAISE EXCEPTION 'Nenhum role SUPER_ADMIN encontrado em ref_security_user_role.';
  END IF;
  IF v_auth_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário com e-mail % não encontrado em auth.users. Crie o usuário no Supabase Auth primeiro.', v_email;
  END IF;

  INSERT INTO public.master_security_user (
    auth_user_id,
    id_tenant,
    id_user_role,
    full_name,
    email
  ) VALUES (
    v_auth_user_id,
    v_tenant_platform_id,
    v_role_super_admin_id,
    'Super Admin Plataforma',
    v_email
  )
  ON CONFLICT (auth_user_id) DO UPDATE SET
    id_tenant = EXCLUDED.id_tenant,
    id_user_role = EXCLUDED.id_user_role,
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    updated_at = now();

  RAISE NOTICE 'SUCESSO: master_security_user criada/atualizada para auth_user_id = %. Faça login e acesse /pt-BR/platform.', v_auth_user_id;
END $$;
