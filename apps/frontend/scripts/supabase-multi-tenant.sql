-- ============================================================
-- SQL COMPLETO - AgendaFácil Multi-Tenant por URL
-- ============================================================

-- 1. SCHEMA APP
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_namespace WHERE nspname = 'app') THEN
        CREATE SCHEMA app;
    END IF;
END $$;

-- 2. FUNÇÕES AUXILIARES
CREATE OR REPLACE FUNCTION app.fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- CORRIGIDA: fn_get_current_tenant_id usando master_security_user
CREATE OR REPLACE FUNCTION app.fn_get_current_tenant_id()
RETURNS BIGINT AS $$
DECLARE
    v_tenant_id BIGINT;
BEGIN
    -- Tenta obter do usuário autenticado
    SELECT msu.id_tenant INTO v_tenant_id
    FROM master_security_user msu
    WHERE msu.user_id = auth.uid()
    LIMIT 1;

    RETURN v_tenant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app.fn_is_tenant_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM master_security_user
        WHERE user_id = auth.uid()
        AND role = 'TENANT_ADMIN'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app.fn_get_current_user_id()
RETURNS UUID AS $$
BEGIN
    RETURN auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. TABELAS PRINCIPAIS

-- MASTER TENANT
CREATE TABLE IF NOT EXISTS master_tenant (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    slug CITEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_platform BOOLEAN NOT NULL DEFAULT FALSE,
    default_locale TEXT NOT NULL DEFAULT 'pt-BR',
    supported_locales TEXT[] NOT NULL DEFAULT ARRAY['pt-BR'],
    timezone TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- TENANT SETTINGS
CREATE TABLE IF NOT EXISTS tenant_settings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_tenant BIGINT NOT NULL REFERENCES master_tenant(id) ON DELETE CASCADE,
    logo_url TEXT,
    primary_color TEXT DEFAULT '#3B82F6',
    secondary_color TEXT DEFAULT '#1E40AF',
    public_name TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    address_zipcode TEXT,
    address_street TEXT,
    address_number TEXT,
    address_complement TEXT,
    address_neighborhood TEXT,
    address_city TEXT,
    address_state TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX ix_tenant_settings_id_tenant ON tenant_settings(id_tenant);

-- MASTER TENANT DOMAIN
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

CREATE INDEX ix_master_tenant_domain_id_tenant ON master_tenant_domain(id_tenant);

-- MASTER SECURITY USER
CREATE TABLE IF NOT EXISTS master_security_user (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_tenant BIGINT NOT NULL REFERENCES master_tenant(id) ON DELETE CASCADE,
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email CITEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'CITIZEN' CHECK (role IN ('TENANT_ADMIN', 'OPERATOR', 'CITIZEN')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX ix_master_security_user_id_tenant ON master_security_user(id_tenant);
CREATE INDEX ix_master_security_user_user_id ON master_security_user(user_id);
CREATE UNIQUE INDEX ix_master_security_user_email_tenant ON master_security_user(email, id_tenant);

-- UNITS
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
    slug TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX ix_units_id_tenant ON units(id_tenant);
CREATE INDEX ix_units_slug ON units(slug);
CREATE UNIQUE INDEX ix_units_name_tenant ON units(name, id_tenant);

-- SERVICES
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

CREATE INDEX ix_services_id_tenant ON services(id_tenant);

-- BOOKINGS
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

CREATE INDEX ix_bookings_tenant_id ON bookings(tenant_id);
CREATE INDEX ix_bookings_citizen_id ON bookings(citizen_id);
CREATE INDEX ix_bookings_date ON bookings(date);

-- 4. TRIGGERS
DROP TRIGGER IF EXISTS trg_tenant_settings_updated_at ON tenant_settings;
CREATE TRIGGER trg_tenant_settings_updated_at
    BEFORE UPDATE ON tenant_settings
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_master_tenant_updated_at ON master_tenant;
CREATE TRIGGER trg_master_tenant_updated_at
    BEFORE UPDATE ON master_tenant
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_master_security_user_updated_at ON master_security_user;
CREATE TRIGGER trg_master_security_user_updated_at
    BEFORE UPDATE ON master_security_user
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_units_updated_at ON units;
CREATE TRIGGER trg_units_updated_at
    BEFORE UPDATE ON units
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_services_updated_at ON services;
CREATE TRIGGER trg_services_updated_at
    BEFORE UPDATE ON services
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
CREATE TRIGGER trg_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION app.fn_set_updated_at();

-- 5. HABILITAR RLS
ALTER TABLE master_tenant ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_tenant_domain ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_security_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- 6. POLÍTICAS RLS

-- master_tenant: qualquer um pode ver
DROP POLICY IF EXISTS "Anyone can view tenants" ON master_tenant;
CREATE POLICY "Anyone can view tenants" ON master_tenant FOR SELECT USING (true);

-- tenant_settings: usuários do tenant
DROP POLICY IF EXISTS "Tenant users can view settings" ON tenant_settings;
CREATE POLICY "Tenant users can view settings" ON tenant_settings
    FOR SELECT USING (id_tenant = app.fn_get_current_tenant_id());

DROP POLICY IF EXISTS "Tenant admins can manage settings" ON tenant_settings;
CREATE POLICY "Tenant admins can manage settings" ON tenant_settings
    FOR ALL USING (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin())
    WITH CHECK (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin());

-- master_tenant_domain: qualquer um pode ver
DROP POLICY IF EXISTS "Anyone can view domains" ON master_tenant_domain;
CREATE POLICY "Anyone can view domains" ON master_tenant_domain FOR SELECT USING (true);

-- master_security_user: usuários do tenant
DROP POLICY IF EXISTS "Tenant users can view" ON master_security_user;
CREATE POLICY "Tenant users can view" ON master_security_user
    FOR SELECT USING (id_tenant = app.fn_get_current_tenant_id());

DROP POLICY IF EXISTS "Tenant admins can manage users" ON master_security_user;
CREATE POLICY "Tenant admins can manage users" ON master_security_user
    FOR ALL USING (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin())
    WITH CHECK (id_tenant = app.fn_get_current_tenant_id() AND app.fn_is_tenant_admin());

-- units
DROP POLICY IF EXISTS "Tenant users can view units" ON units;
CREATE POLICY "Tenant users can view units" ON units
    FOR SELECT USING (id_tenant = app.fn_get_current_tenant_id());

DROP POLICY IF EXISTS "Tenant staff can manage units" ON units;
CREATE POLICY "Tenant staff can manage units" ON units
    FOR ALL USING (id_tenant = app.fn_get_current_tenant_id())
    WITH CHECK (id_tenant = app.fn_get_current_tenant_id());

-- services
DROP POLICY IF EXISTS "Tenant users can view services" ON services;
CREATE POLICY "Tenant users can view services" ON services
    FOR SELECT USING (id_tenant = app.fn_get_current_tenant_id());

DROP POLICY IF EXISTS "Tenant staff can manage services" ON services;
CREATE POLICY "Tenant staff can manage services" ON services
    FOR ALL USING (id_tenant = app.fn_get_current_tenant_id())
    WITH CHECK (id_tenant = app.fn_get_current_tenant_id());

-- bookings
DROP POLICY IF EXISTS "Tenant users can view bookings" ON bookings;
CREATE POLICY "Tenant users can view bookings" ON bookings
    FOR SELECT USING (tenant_id = app.fn_get_current_tenant_id());

DROP POLICY IF EXISTS "Tenant staff can manage bookings" ON bookings;
CREATE POLICY "Tenant staff can manage bookings" ON bookings
    FOR ALL USING (tenant_id = app.fn_get_current_tenant_id())
    WITH CHECK (tenant_id = app.fn_get_current_tenant_id());

-- 7. CRIAR TENANT INICIAL
DO $$
DECLARE
    tenant_count INTEGER;
    v_tenant_id BIGINT;
BEGIN
    SELECT COUNT(*) INTO tenant_count FROM master_tenant;
    
    IF tenant_count = 0 THEN
        -- Criar tenant platform
        INSERT INTO master_tenant (name, slug, is_platform, default_locale)
        VALUES ('AgendaFácil', 'agendafacil', TRUE, 'pt-BR')
        RETURNING id INTO v_tenant_id;
        
        -- Criar settings padrão
        INSERT INTO tenant_settings (id_tenant, public_name, primary_color)
        VALUES (v_tenant_id, 'AgendaFácil', '#3B82F6');
        
        RAISE NOTICE 'Tenant platform criado!';
    END IF;
END $$;

-- 8. CRIAR PLATAFORMA
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM master_tenant WHERE slug = 'platform') THEN
        INSERT INTO master_tenant (name, slug, is_platform, default_locale)
        VALUES ('Plataforma', 'platform', TRUE, 'pt-BR');
    END IF;
END $$;
