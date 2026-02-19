'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Shield, LogOut, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function PlatformLayoutClient({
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
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gov-blue-50 text-gov-blue-600 border border-gov-blue-200">
              <Shield className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <span className="text-sm font-extrabold tracking-tight text-gray-900 block">
                Painel Plataforma
              </span>
              <Link
                href={`/${locale}/admin`}
                className="text-xs text-gray-500 hover:text-gov-blue-600"
              >
                Voltar ao admin
              </Link>
            </div>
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
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
