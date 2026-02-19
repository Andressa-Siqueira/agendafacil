import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getCurrentSecurityProfile } from '@/lib/admin-auth';
import { AdminLayoutClient } from './AdminLayoutClient';
import { DEFAULT_LOCALE } from '@/config/locale';

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const result = await getCurrentSecurityProfile();
  if ('error' in result) {
    redirect(`/${DEFAULT_LOCALE}/login?next=/${DEFAULT_LOCALE}/admin`);
  }
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
