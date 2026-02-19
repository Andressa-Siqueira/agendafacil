import { NextResponse } from 'next/server';
import { getCurrentSecurityProfile } from '@/lib/admin-auth';
import { getIsPlatformSuperAdmin } from '@/lib/auth/requirePlatformSuperAdmin';

export async function GET() {
  const result = await getCurrentSecurityProfile();

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const { profile } = result;
  const is_platform_super_admin = await getIsPlatformSuperAdmin();

  return NextResponse.json({
    user_id: profile.auth_user_id,
    role: profile.role ?? 'VIEWER',
    full_name: profile.full_name ?? null,
    email: profile.email ?? null,
    is_platform_super_admin,
  });
}
