import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getIsPlatformSuperAdmin } from '@/lib/auth/requirePlatformSuperAdmin';
import { getCurrentSecurityProfile } from '@/lib/admin-auth';
import { PlatformLayoutClient } from './PlatformLayoutClient';
import { RedirectToAdmin } from './RedirectToAdmin';
import { DEFAULT_LOCALE } from '@/config/locale';

export default async function PlatformLayout({
  children,
}: {
  children: ReactNode;
}) {
  let result: Awaited<ReturnType<typeof getCurrentSecurityProfile>>;
  try {
    result = await getCurrentSecurityProfile();
  } catch {
    redirect(`/${DEFAULT_LOCALE}/login?next=/${DEFAULT_LOCALE}/platform`);
  }
  if ('error' in result) {
    redirect(`/${DEFAULT_LOCALE}/login?next=/${DEFAULT_LOCALE}/platform`);
  }
  const isPlatformSuperAdmin = await getIsPlatformSuperAdmin();
  if (!isPlatformSuperAdmin) {
    return <RedirectToAdmin />;
  }
  return <PlatformLayoutClient>{children}</PlatformLayoutClient>;
}
