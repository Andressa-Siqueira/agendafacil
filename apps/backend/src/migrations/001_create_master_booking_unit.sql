-- Script de migração para a tabela de unidades de agendamento
-- Execute este script no banco de dados PostgreSQL

-- Criar a tabela master_booking_unit se não existir
CREATE TABLE IF NOT EXISTS public.master_booking_unit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  id_tenant uuid NOT NULL REFERENCES public.master_tenant(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug citext NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  address text NULL,
  city text NULL,
  state text NULL,
  postal_code text NULL,
  phone text NULL,
  email citext NULL,
  timezone text NULL DEFAULT 'America/Sao_Paulo',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_units_tenant ON public.master_booking_unit(id_tenant);
CREATE INDEX IF NOT EXISTS idx_units_slug ON public.master_booking_unit(slug);

-- Adicionar comentários
COMMENT ON TABLE public.master_booking_unit IS 'Unidades de atendimento de cada tenant (prefeitura)';
COMMENT ON COLUMN public.master_booking_unit.id_tenant IS 'ID do tenant (prefeitura)';
COMMENT ON COLUMN public.master_booking_unit.name IS 'Nome da unidade (ex: Posto Central)';
COMMENT ON COLUMN public.master_booking_unit.slug IS 'Slug único da unidade (ex: posto-central)';
COMMENT ON COLUMN public.master_booking_unit.is_active IS 'Indica se a unidade está ativa';
COMMENT ON COLUMN public.master_booking_unit.address IS 'Endereço da unidade';
COMMENT ON COLUMN public.master_booking_unit.city IS 'Cidade';
COMMENT ON COLUMN public.master_booking_unit.state IS 'Estado (UF)';
COMMENT ON COLUMN public.master_booking_unit.postal_code IS 'CEP';
COMMENT ON COLUMN public.master_booking_unit.phone IS 'Telefone de contato';
COMMENT ON COLUMN public.master_booking_unit.email IS 'E-mail da unidade';
