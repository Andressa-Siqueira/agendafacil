'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function LoginFormFallback() {
  return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="h-8 w-8 animate-spin text-gov-blue-600" aria-hidden />
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const next = searchParams.get('next');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        setCheckingAuth(false);
        return;
      }
      fetch('/api/auth/me')
        .then((res) => (res.ok ? res.json() : null))
        .then((meData) => {
          const isPlatformSuperAdmin = meData?.is_platform_super_admin === true;
          const adminPath = `/${locale}/admin`;
          if (next) {
            const nextPath = next.startsWith('/') ? next : `/${next}`;
            if (nextPath.startsWith(`/${locale}/platform`)) {
              router.replace(isPlatformSuperAdmin ? nextPath : adminPath);
            } else if (nextPath.startsWith(`/${locale}/admin`) || nextPath === `/${locale}/admin`) {
              router.replace(nextPath);
            } else {
              router.replace(nextPath);
            }
          } else {
            router.replace(isPlatformSuperAdmin ? `/${locale}/platform` : adminPath);
          }
        })
        .catch(() => setCheckingAuth(false))
        .finally(() => setCheckingAuth(false));
    });
  }, [locale, next, router, supabase.auth]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'E-mail ou senha inválidos'
          : authError.message,
      );
      setLoading(false);
      return;
    }

    const meRes = await fetch('/api/auth/me');
    const meData = meRes.ok ? await meRes.json() : null;
    const isPlatformSuperAdmin = meData?.is_platform_super_admin === true;
    const adminPath = `/${locale}/admin`;

    if (next) {
      const nextPath = next.startsWith('/') ? next : `/${next}`;
      if (nextPath.startsWith(`/${locale}/platform`)) {
        router.replace(isPlatformSuperAdmin ? nextPath : adminPath);
      } else if (nextPath.startsWith(`/${locale}/admin`) || nextPath === `/${locale}/admin`) {
        router.replace(nextPath);
      } else {
        router.replace(nextPath);
      }
    } else {
      router.replace(isPlatformSuperAdmin ? `/${locale}/platform` : adminPath);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-gov-blue-600" aria-hidden />
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
            E-mail
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gov-blue-400 pointer-events-none" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-white placeholder:text-gray-400 text-gray-900 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent hover:border-gray-300"
              placeholder="Insira seu e-mail"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
            Senha
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gov-blue-400 pointer-events-none" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-gray-200 bg-white placeholder:text-gray-400 text-gray-900 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gov-blue-500 focus:border-transparent hover:border-gray-300"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-gov-blue-400 hover:text-gov-blue-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gov-blue-500 rounded"
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <Link
            href={`/${locale}/forgot-password`}
            className="text-sm text-gov-blue-600 hover:text-gov-blue-700 font-medium"
          >
            Esqueceu sua senha?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gov-blue-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-gov-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-gov-blue-500 focus:ring-offset-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Entrando...
            </>
          ) : (
            'Entrar'
          )}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormFallback />}>
      <LoginForm />
    </Suspense>
  );
}
