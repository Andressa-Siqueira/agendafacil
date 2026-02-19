import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requirePlatformSuperAdmin } from '@/lib/auth/requirePlatformSuperAdmin';

/**
 * GET /api/platform/tenants/[id]
 * Detalhe do tenant (apenas platform super admin).
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const err = await requirePlatformSuperAdmin();
  if (err) return err;

  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum < 1) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: tenant, error } = await admin
    .from('master_tenant')
    .select('id, name, slug, default_locale, supported_locales, is_platform, brand, created_at')
    .eq('id', idNum)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant não encontrado' }, { status: 404 });
  }

  const { data: domains } = await admin
    .from('master_tenant_domain')
    .select('id, domain, is_active, created_at')
    .eq('id_tenant', idNum)
    .order('id', { ascending: true });

  return NextResponse.json({
    ...tenant,
    domains: domains ?? [],
  });
}

/**
 * PATCH /api/platform/tenants/[id]
 * Atualiza tenant (branding, status do domínio, etc.). Apenas platform super admin.
 * Body: name?, default_locale?, supported_locales?, brand?, domain_active? (boolean para domínio principal)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const err = await requirePlatformSuperAdmin();
  if (err) return err;

  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum < 1) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  let body: {
    name?: string;
    default_locale?: string;
    supported_locales?: string[];
    brand?: Record<string, unknown>;
    domain_active?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: existing } = await admin.from('master_tenant').select('id').eq('id', idNum).maybeSingle();
  if (!existing) {
    return NextResponse.json({ error: 'Tenant não encontrado' }, { status: 404 });
  }

  const updates: { name?: string; default_locale?: string; supported_locales?: string[]; brand?: Record<string, unknown> } = {};
  if (typeof body.name === 'string') updates.name = body.name.trim();
  if (typeof body.default_locale === 'string') updates.default_locale = body.default_locale;
  if (Array.isArray(body.supported_locales)) updates.supported_locales = body.supported_locales;
  if (body.brand !== undefined && body.brand !== null) updates.brand = body.brand;

  if (Object.keys(updates).length > 0) {
    const { error: updateError } = await admin
      .from('master_tenant')
      .update(updates)
      .eq('id', idNum);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }
  }

  if (typeof body.domain_active === 'boolean') {
    const { data: firstDomain } = await admin
      .from('master_tenant_domain')
      .select('id')
      .eq('id_tenant', idNum)
      .limit(1)
      .maybeSingle();
    if (firstDomain) {
      await admin
        .from('master_tenant_domain')
        .update({ is_active: body.domain_active })
        .eq('id', firstDomain.id);
    }
  }

  const { data: tenant } = await admin
    .from('master_tenant')
    .select('id, name, slug, default_locale, supported_locales, brand')
    .eq('id', idNum)
    .single();

  return NextResponse.json({ tenant: tenant ?? {} });
}
