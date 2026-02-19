import { NextResponse } from 'next/server';
import { getCurrentSecurityProfile } from '@/lib/admin-auth';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Retorna true se o usuário autenticado é SUPER_ADMIN do tenant plataforma.
 * Usar em Server Components (ex.: layout do painel plataforma).
 */
export async function getIsPlatformSuperAdmin(): Promise<boolean> {
  const result = await getCurrentSecurityProfile();
  if ('error' in result) return false;
  if (result.profile.role !== 'SUPER_ADMIN') return false;
  const admin = createAdminClient();
  const { data: tenant } = await admin
    .from('master_tenant')
    .select('is_platform')
    .eq('id', result.profile.id_tenant)
    .maybeSingle();
  return !!(tenant?.is_platform);
}

/**
 * Verifica se o usuário autenticado é SUPER_ADMIN do tenant plataforma (is_platform = true).
 * Usar em Route Handlers de /api/platform/*.
 * Retorna null se autorizado; caso contrário retorna NextResponse com 401 ou 403.
 */
export async function requirePlatformSuperAdmin(): Promise<NextResponse | null> {
  const result = await getCurrentSecurityProfile();
  if ('error' in result) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  const { profile } = result;
  if (profile.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Acesso negado. Apenas super admin da plataforma.' },
      { status: 403 }
    );
  }

  const admin = createAdminClient();
  const { data: tenant, error } = await admin
    .from('master_tenant')
    .select('id, is_platform')
    .eq('id', profile.id_tenant)
    .maybeSingle();

  if (error || !tenant || !tenant.is_platform) {
    return NextResponse.json(
      { error: 'Acesso negado. Apenas super admin da plataforma.' },
      { status: 403 }
    );
  }

  return null;
}
