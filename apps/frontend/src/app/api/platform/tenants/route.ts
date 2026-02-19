import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requirePlatformSuperAdmin } from '@/lib/auth/requirePlatformSuperAdmin';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

/**
 * GET /api/platform/tenants
 * Lista tenants (apenas platform super admin).
 */
export async function GET() {
  const err = await requirePlatformSuperAdmin();
  if (err) return err;

  const admin = createAdminClient();
  const { data: tenants, error } = await admin
    .from('master_tenant')
    .select('id, name, slug, default_locale, supported_locales, is_platform, brand, created_at')
    .order('id', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: domains } = await admin
    .from('master_tenant_domain')
    .select('id_tenant, domain, is_active')
    .eq('is_active', true);

  const domainByTenant = (domains ?? []).reduce<Record<number, string>>((acc, d) => {
    if (!acc[d.id_tenant]) acc[d.id_tenant] = d.domain;
    return acc;
  }, {});

  const items = (tenants ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    default_locale: t.default_locale,
    supported_locales: t.supported_locales ?? [],
    is_platform: t.is_platform ?? false,
    brand: t.brand,
    created_at: t.created_at,
    domain: domainByTenant[t.id] ?? null,
  }));

  return NextResponse.json({ items });
}

/**
 * POST /api/platform/tenants
 * Cria tenant + domínio principal + admin inicial (convite por e-mail).
 * Body: name, slug, domain, default_locale?, supported_locales?, timezone?, admin_email, admin_name?
 */
export async function POST(request: NextRequest) {
  const err = await requirePlatformSuperAdmin();
  if (err) return err;

  let body: {
    name: string;
    slug: string;
    domain: string;
    default_locale?: string;
    supported_locales?: string[];
    timezone?: string;
    admin_email: string;
    admin_name?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase().replace(/\s+/g, '-') : '';
  const domain = typeof body.domain === 'string' ? body.domain.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0] : '';
  const default_locale = body.default_locale ?? 'pt-BR';
  const supported_locales = Array.isArray(body.supported_locales) ? body.supported_locales : ['pt-BR'];
  const admin_email = typeof body.admin_email === 'string' ? body.admin_email.trim().toLowerCase() : '';
  const admin_name = typeof body.admin_name === 'string' ? body.admin_name.trim() : '';

  if (!name) return NextResponse.json({ error: 'name é obrigatório' }, { status: 400 });
  if (!slug) return NextResponse.json({ error: 'slug é obrigatório' }, { status: 400 });
  if (!domain) return NextResponse.json({ error: 'domain é obrigatório' }, { status: 400 });
  if (!admin_email) return NextResponse.json({ error: 'admin_email é obrigatório' }, { status: 400 });

  const admin = createAdminClient();

  const { data: existingSlug } = await admin.from('master_tenant').select('id').eq('slug', slug).maybeSingle();
  if (existingSlug) {
    return NextResponse.json({ error: 'slug já em uso' }, { status: 400 });
  }

  const { data: existingDomain } = await admin.from('master_tenant_domain').select('id').eq('domain', domain).maybeSingle();
  if (existingDomain) {
    return NextResponse.json({ error: 'domain já em uso' }, { status: 400 });
  }

  const { data: tenant, error: tenantError } = await admin
    .from('master_tenant')
    .insert({
      name,
      slug,
      default_locale,
      supported_locales,
      is_platform: false,
    })
    .select('id, name, slug, default_locale, supported_locales')
    .single();

  if (tenantError || !tenant) {
    return NextResponse.json(
      { error: tenantError?.message ?? 'Falha ao criar tenant' },
      { status: 500 }
    );
  }

  const { error: domainError } = await admin.from('master_tenant_domain').insert({
    id_tenant: tenant.id,
    domain,
    is_active: true,
  });

  if (domainError) {
    await admin.from('master_tenant').delete().eq('id', tenant.id);
    return NextResponse.json(
      { error: domainError.message },
      { status: 500 }
    );
  }

  const redirectTo = `${APP_URL}/${default_locale}/login`;
  const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
    admin_email,
    {
      data: {
        tenant_id: tenant.id,
        id_tenant: tenant.id,
        role: 'ADMIN',
        full_name: admin_name || name,
      },
      redirectTo,
    }
  );

  if (inviteError) {
    await admin.from('master_tenant_domain').delete().eq('id_tenant', tenant.id).eq('domain', domain);
    await admin.from('master_tenant').delete().eq('id', tenant.id);
    return NextResponse.json({ error: inviteError.message }, { status: 400 });
  }

  const newAuthUserId = inviteData?.user?.id;
  if (!newAuthUserId) {
    return NextResponse.json({ error: 'Falha ao criar usuário admin' }, { status: 500 });
  }

  const { data: roleRow, error: roleError } = await admin
    .from('ref_security_user_role')
    .select('id')
    .eq('code', 'ADMIN')
    .eq('is_active', true)
    .maybeSingle();

  if (roleError || !roleRow) {
    return NextResponse.json({ error: 'Cargo ADMIN não encontrado' }, { status: 500 });
  }

  const { error: insertUserError } = await admin.from('master_security_user').insert({
    auth_user_id: newAuthUserId,
    id_tenant: tenant.id,
    id_user_role: roleRow.id,
    full_name: admin_name || name,
    email: admin_email,
  });

  if (insertUserError) {
    return NextResponse.json(
      { error: insertUserError.message, tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug } },
      { status: 500 }
    );
  }

  return NextResponse.json({
    tenant: {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      default_locale: tenant.default_locale,
      supported_locales: tenant.supported_locales,
      domain,
      admin_email,
    },
  });
}
