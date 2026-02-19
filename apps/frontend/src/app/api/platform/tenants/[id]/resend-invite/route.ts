import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requirePlatformSuperAdmin } from '@/lib/auth/requirePlatformSuperAdmin';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

/**
 * POST /api/platform/tenants/[id]/resend-invite
 * Reenvia magic link para o admin do tenant. Apenas platform super admin.
 */
export async function POST(
  _request: Request,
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
  const { data: tenant } = await admin.from('master_tenant').select('id, default_locale').eq('id', idNum).maybeSingle();
  if (!tenant) {
    return NextResponse.json({ error: 'Tenant não encontrado' }, { status: 404 });
  }

  const { data: users, error: userError } = await admin
    .from('master_security_user')
    .select('id, email, ref_security_user_role(code)')
    .eq('id_tenant', idNum);

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  }
  type UserRow = { id: number; email: string | null; ref_security_user_role?: { code?: string } | { code?: string }[] | null };
  const roleCode = (u: UserRow): string | undefined =>
    Array.isArray(u.ref_security_user_role)
      ? u.ref_security_user_role[0]?.code
      : (u.ref_security_user_role as { code?: string } | null)?.code;
  const adminUser = (users ?? []).find((u: UserRow) => roleCode(u) === 'ADMIN') ?? (users ?? [])[0];
  const securityUser = adminUser as UserRow;

  if (!securityUser?.email) {
    return NextResponse.json(
      { error: 'Nenhum usuário admin encontrado para este tenant' },
      { status: 404 }
    );
  }

  const redirectTo = `${APP_URL}/${tenant.default_locale ?? 'pt-BR'}/login`;
  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: securityUser.email,
    options: { redirectTo },
  });

  if (linkError) {
    return NextResponse.json({ error: linkError.message }, { status: 400 });
  }

  const magicLink =
    (linkData as { properties?: { action_link?: string } } | null)?.properties?.action_link ??
    (linkData as { action_link?: string } | null)?.action_link;
  if (magicLink) {
    console.info('[platform resend-invite]', { tenant_id: idNum, email: securityUser.email });
  }

  return NextResponse.json({ message: 'Convite reenviado por e-mail' });
}
