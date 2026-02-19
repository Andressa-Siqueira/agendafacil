'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

/**
 * Desloga o usuário e redireciona para o login. Usado quando o usuário acessa
 * /platform sem ser platform super admin (não tem permissão).
 */
export function RedirectToAdmin() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const segments = (pathname ?? '').split('/').filter(Boolean);
    const locale = segments[0] ?? 'pt-BR';

    const signOutAndRedirect = async () => {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace(`/${locale}/login`);
    };

    signOutAndRedirect();
  }, [router, pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <p className="text-sm text-gray-500">Encerrando sessão...</p>
    </div>
  );
}
