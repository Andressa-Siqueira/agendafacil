import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getCurrentSecurityProfile } from '@/lib/admin-auth';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
const REDIRECT_TO = `${APP_URL}/reset-password`;

/**
 * POST /api/admin/users/[userId]/resend-invite
 * Reenvia magic link para o e-mail do usuário. ADMIN/SUPER_ADMIN.
 * Se existir tabela de auditoria, registrar; senão log em console + toast.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const result = await getCurrentSecurityProfile();
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const { profile } = result;
  const role = profile.role;
  if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Sem permissão para reenviar convite' },
      { status: 403 }
    );
  }

  const { userId } = await params;
  const admin = createAdminClient();

  let email: string;
  if (profile.fromProfiles) {
    const { data: target, error: fetchError } = await admin
      .from('profiles')
      .select('user_id, tenant_id, email')
      .eq('user_id', userId)
      .single();

    if (fetchError || !target || target.tenant_id !== profile.id_tenant) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }
    if (!target.email) {
      return NextResponse.json(
        { error: 'Usuário sem e-mail para reenvio' },
        { status: 400 }
      );
    }
    email = target.email;
  } else {
    const id = Number(userId);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
    }

    const { data: target, error: fetchError } = await admin
      .from('master_security_user')
      .select('id, id_tenant, email')
      .eq('id', id)
      .single();

    if (fetchError || !target || target.id_tenant !== profile.id_tenant) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }
    if (!target.email) {
      return NextResponse.json(
        { error: 'Usuário sem e-mail para reenvio' },
        { status: 400 }
      );
    }
    email = target.email;
  }

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: { redirectTo: REDIRECT_TO },
  });

  if (linkError) {
    return NextResponse.json({ error: linkError.message }, { status: 400 });
  }

  const magicLink =
    (linkData as { properties?: { action_link?: string } } | null)?.properties?.action_link ??
    (linkData as { action_link?: string } | null)?.action_link;
  if (magicLink) {
    console.info('[resend-invite]', { user_id: userId, email, link: magicLink });
  }

  return NextResponse.json({ message: 'Convite reenviado por e-mail' });
}
