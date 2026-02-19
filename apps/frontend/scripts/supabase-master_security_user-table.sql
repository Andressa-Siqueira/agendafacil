-- Estrutura da tabela master_security_user (referência)
-- Ajuste RLS e policies conforme supabase-rls-master_security_user.sql

CREATE TABLE IF NOT EXISTS public.master_security_user (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  auth_user_id uuid NOT NULL,
  id_tenant bigint NOT NULL,
  id_user_role integer NOT NULL,
  full_name text NOT NULL,
  email public.citext NOT NULL,
  cpf text NULL,
  phone text NULL,
  is_active boolean NOT NULL DEFAULT true,
  first_access_at timestamp with time zone NULL,
  last_access_at timestamp with time zone NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid NULL,
  updated_by uuid NULL,
  CONSTRAINT master_security_user_pkey PRIMARY KEY (id),
  CONSTRAINT master_security_user_id_tenant_email_key UNIQUE (id_tenant, email),
  CONSTRAINT master_security_user_auth_user_id_key UNIQUE (auth_user_id),
  CONSTRAINT master_security_user_id_user_role_fkey FOREIGN KEY (id_user_role) REFERENCES ref_security_user_role (id) ON DELETE RESTRICT,
  CONSTRAINT master_security_user_auth_user_id_fkey FOREIGN KEY (auth_user_id) REFERENCES auth.users (id) ON DELETE CASCADE,
  CONSTRAINT master_security_user_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES auth.users (id) ON DELETE SET NULL,
  CONSTRAINT master_security_user_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users (id) ON DELETE SET NULL,
  CONSTRAINT master_security_user_id_tenant_fkey FOREIGN KEY (id_tenant) REFERENCES master_tenant (id) ON DELETE RESTRICT
) TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS ix_master_security_user_id_tenant ON public.master_security_user USING btree (id_tenant) TABLESPACE pg_default;
CREATE INDEX IF NOT EXISTS ix_master_security_user_auth_user_id ON public.master_security_user USING btree (auth_user_id) TABLESPACE pg_default;

-- Trigger updated_at (requer app.fn_set_updated_at)
-- CREATE TRIGGER trg_master_security_user_updated_at
--   BEFORE UPDATE ON master_security_user FOR EACH ROW
--   EXECUTE FUNCTION app.fn_set_updated_at();
