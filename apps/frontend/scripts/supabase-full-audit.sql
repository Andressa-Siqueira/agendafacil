-- ============================================================
-- AUDITORIA COMPLETA DO BANCO - AgendaFácil SaaS
-- ============================================================

-- ============================================================
-- 1. CRIAÇÃO DE SCHEMA APP SE NÃO EXISTIR
-- ============================================================

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_namespace WHERE nspname = 'app') THEN
        CREATE SCHEMA app;
    END IF;
END $$;

-- ============================================================
-- 2. FUNÇÕES AUXILIARES
-- ============================================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION app.fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para obter tenant_id do usuário atual
CREATE OR REPLACE FUNCTION app.fn_get_current_tenant_id()
RETURNS BIGINT AS $$
DECLARE
    tenant_id BIGINT;
BEGIN
    SELECT tenant_id::BIGINT INTO tenant_id
    FROM users
    WHERE id = auth.uid()
    LIMIT 1;
    
    RETURN tenant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se usuário é admin do tenant
CREATE OR REPLACE FUNCTION app.fn_is_tenant_admin()
RETURNS BOOLEAN AS $$
DECLARE
    is_admin BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM users
        WHERE id = auth.uid()
        AND role = 'TENANT_ADMIN'
    ) INTO is_admin;
    
    RETURN is_admin;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 3. TABELAS PRINCIPAIS
-- ============================================================

-- Tabela de Tenant (multi-tenant)
CREATE TABLE IF NOT EXISTS master_tenant (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    slug CITEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    default_locale TEXT NOT NULL DEFAULT 'pt-BR',
    supported_locales TEXT[] NOT NULL DEFAULT ARRAY['pt-BR'],
    timezone TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
    brand_primary_color TEXT,
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_platform BOOLEAN NOT NULL DEFAULT FALSE
);

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trg_master_tenant_updated_at ON master_tenant;
CREATE TRIGGER trg_master_tenant_updated_at
    BEFORE UPDATE ON master_tenant
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

-- Tabela de Domínios de Tenant
CREATE TABLE IF NOT EXISTS master_tenant_domain (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_tenant BIGINT NOT NULL REFERENCES master_tenant(id) ON DELETE CASCADE,
    domain CITEXT NOT NULL UNIQUE,
    kind TEXT NOT NULL DEFAULT 'public',
    is_primary BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS ix_master_tenant_domain_id_tenant ON master_tenant_domain(id_tenant);

-- Tabela de Usuários do Sistema
CREATE TABLE IF NOT EXISTS master_security_user (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES master_tenant(id) ON DELETE CASCADE,
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email CITEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'CITIZEN' CHECK (role IN ('TENANT_ADMIN', 'OPERATOR', 'CITIZEN')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_master_security_user_tenant_id ON master_security_user(tenant_id);
CREATE INDEX IF NOT EXISTS ix_master_security_user_user_id ON master_security_user(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS ix_master_security_user_email_tenant ON master_security_user(email, tenant_id);

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trg_master_security_user_updated_at ON master_security_user;
CREATE TRIGGER trg_master_security_user_updated_at
    BEFORE UPDATE ON master_security_user
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

-- Tabela de Unidades (filiais)
CREATE TABLE IF NOT EXISTS units (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_tenant BIGINT NOT NULL REFERENCES master_tenant(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    phone TEXT,
    email TEXT,
    address_zipcode TEXT,
    address_street TEXT,
    address_number TEXT,
    address_complement TEXT,
    address_neighborhood TEXT,
    address_city TEXT,
    address_state TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_units_id_tenant ON units(id_tenant);
CREATE INDEX IF NOT EXISTS ix_units_is_active ON units(is_active);
CREATE UNIQUE INDEX IF NOT EXISTS ix_units_name_tenant ON units(name, id_tenant);

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trg_units_updated_at ON units;
CREATE TRIGGER trg_units_updated_at
    BEFORE UPDATE ON units
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

-- Tabela de Serviços
CREATE TABLE IF NOT EXISTS services (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_tenant BIGINT NOT NULL REFERENCES master_tenant(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    capacity_per_slot INTEGER NOT NULL DEFAULT 1,
    required_docs TEXT[],
    instructions TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_services_id_tenant ON services(id_tenant);

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trg_services_updated_at ON services;
CREATE TRIGGER trg_services_updated_at
    BEFORE UPDATE ON services
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

-- Tabela de Agendamentos
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES master_tenant(id) ON DELETE CASCADE,
    citizen_id BIGINT NOT NULL REFERENCES master_security_user(id) ON DELETE CASCADE,
    service_id BIGINT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    unit_id BIGINT REFERENCES units(id) ON DELETE SET NULL,
    protocol TEXT NOT NULL UNIQUE,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'CHECKED_IN', 'COMPLETED', 'NO_SHOW', 'CANCELLED', 'RESCHEDULED')),
    notes TEXT,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_bookings_tenant_id ON bookings(tenant_id);
CREATE INDEX IF NOT EXISTS ix_bookings_citizen_id ON bookings(citizen_id);
CREATE INDEX IF NOT EXISTS ix_bookings_date ON bookings(date);
CREATE INDEX IF NOT EXISTS ix_bookings_status ON bookings(status);

-- Trigger para updated_at
DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
CREATE TRIGGER trg_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

-- ============================================================
-- 4. HABILITAR RLS EM TODAS AS TABELAS
-- ============================================================

ALTER TABLE master_tenant ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_tenant_domain ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_security_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 5. POLÍTICAS RLS
-- ============================================================

-- MASTER_TENANT: Qualquer um pode ver (para login)
DROP POLICY IF EXISTS "Anyone can view tenants" ON master_tenant;
CREATE POLICY "Anyone can view tenants" ON master_tenant
    FOR SELECT USING (true);

-- MASTER_TENANT_DOMAIN: Qualquer um pode ver
DROP POLICY IF EXISTS "Anyone can view tenant domains" ON master_tenant_domain;
CREATE POLICY "Anyone can view tenant domains" ON master_tenant_domain
    FOR SELECT USING (true);

-- MASTER_SECURITY_USER: Usuários do tenant podem ver
DROP POLICY IF EXISTS "Users can view own tenant users" ON master_security_user;
CREATE POLICY "Users can view own tenant users" ON master_security_user
    FOR SELECT USING (tenant_id = app.fn_get_current_tenant_id());

-- MASTER_SECURITY_USER: Somente admins podem modificar
DROP POLICY IF EXISTS "Tenant admins can manage users" ON master_security_user;
CREATE POLICY "Tenant admins can manage users" ON master_security_user
    FOR ALL
    USING (tenant_id = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin())
    WITH CHECK (tenant_id = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin());

-- UNITS: Usuários do tenant podem ver
DROP POLICY IF EXISTS "Users can view own tenant units" ON units;
CREATE POLICY "Users can view own tenant units" ON units
    FOR SELECT USING (id_tenant = app.fn_get_current_tenant_id());

-- UNITS: Admins podem modificar
DROP POLICY IF EXISTS "Tenant admins can manage units" ON units;
CREATE POLICY "Tenant admins can manage units" ON units
    FOR ALL
    USING (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin())
    WITH CHECK (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin());

-- SERVICES: Usuários do tenant podem ver
DROP POLICY IF EXISTS "Users can view own tenant services" ON services;
CREATE POLICY "Users can view own tenant services" ON services
    FOR SELECT USING (id_tenant = app.fn_get_current_tenant_id());

-- SERVICES: Admins podem modificar
DROP POLICY IF EXISTS "Tenant admins can manage services" ON services;
CREATE POLICY "Tenant admins can manage services" ON services
    FOR ALL
    USING (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin())
    WITH CHECK (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin());

-- BOOKINGS: Usuários do tenant podem ver
DROP POLICY IF EXISTS "Users can view own tenant bookings" ON bookings;
CREATE POLICY "Users can view own tenant bookings" ON bookings
    FOR SELECT USING (tenant_id = app.fn_get_current_tenant_id());

-- BOOKINGS: Admins e operadores podem modificar
DROP POLICY IF EXISTS "Tenant staff can manage bookings" ON bookings;
CREATE POLICY "Tenant staff can manage bookings" ON bookings
    FOR ALL
    USING (
        tenant_id = app.fn_get_current_tenant_id() AND 
        EXISTS (
            SELECT 1 FROM master_security_user 
            WHERE user_id = auth.uid() 
            AND role IN ('TENANT_ADMIN', 'OPERATOR')
        )
    )
    WITH CHECK (
        tenant_id = app.fn_get_current_tenant_id() AND 
        EXISTS (
            SELECT 1 FROM master_security_user 
            WHERE user_id = auth.uid() 
            AND role IN ('TENANT_ADMIN', 'OPERATOR')
        )
    );

-- ============================================================
-- 6. COMENTÁRIOS PARA DOCUMENTAÇÃO
-- ============================================================

COMMENT ON TABLE master_tenant IS 'Tabela principal de tenants (multi-tenant)';
COMMENT ON TABLE master_tenant_domain IS 'Domínios associados a cada tenant';
COMMENT ON TABLE master_security_user IS 'Usuários do sistema vinculados aos tenants';
COMMENT ON TABLE units IS 'Unidades/filiais de cada tenant';
COMMENT ON TABLE services IS 'Serviços disponíveis para agendamento';
COMMENT ON TABLE bookings IS 'Agendamentos realizados';

-- ============================================================
-- 7. CRIAR TENANT INICIAL SE NÃO EXISTIR
-- ============================================================

DO $$
DECLARE
    tenant_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO tenant_count FROM master_tenant;
    
    IF tenant_count = 0 THEN
        INSERT INTO master_tenant (name, slug, is_platform, default_locale)
        VALUES ('Plataforma Principal', 'agendafacil', TRUE, 'pt-BR');
        
        RAISE NOTICE 'Tenant inicial criado com sucesso!';
    ELSE
        RAISE NOTICE 'Tenant(es) já existe(m) no banco.';
    END IF;
END $$;

-- ============================================================
-- VERIFICAR ESTRUTURA FINAL
-- ============================================================

SELECT 
    'Tabelas criadas:' AS status,
    COUNT(*) AS total
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_type = 'BASE TABLE';

SELECT 
    t.table_name,
    COUNT(c.column_name) AS columns,
    COUNT(DISTINCT i.indexname) AS indexes
FROM information_schema.tables t
LEFT JOIN information_schema.columns c ON c.table_name = t.table_name AND c.table_schema = 'public'
LEFT JOIN pg_indexes i ON i.tablename = t.table_name AND i.schemaname = 'public'
WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
GROUP BY t.table_name
ORDER BY t.table_name;
