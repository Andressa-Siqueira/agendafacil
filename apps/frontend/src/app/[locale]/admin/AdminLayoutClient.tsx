'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Calendar, LogOut, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const supabase = createClient();

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.replace(`/${locale}/login`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <header className="bg-white border-b border-gray-200 shrink-0">
        <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/admin`}
              className="inline-flex items-center gap-2 text-neutral-900"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gov-blue-50 text-gov-blue-600 border border-gov-blue-200">
                <Calendar className="h-4 w-4" aria-hidden />
              </span>
              <span className="text-sm font-extrabold tracking-tight">
                AgendaFácil – Admin
              </span>
            </Link>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600 transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gov-blue-500 focus-visible:ring-offset-2 rounded"
          >
            {loggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
            ) : (
              <LogOut className="w-4 h-4" aria-hidden />
            )}
            Sair
          </button>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <AdminSidebar basePath={`/${locale}/admin`} />
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 bg-white lg:bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
}
