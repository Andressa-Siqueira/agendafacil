'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type PageState = 'validating' | 'invalid' | 'ready' | 'success' | 'submit_error';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const [state, setState] = useState<PageState>('validating');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    const code = searchParams.get('code');
    const errorParam = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    if (errorParam) {
      // Show user-friendly error message
      if (errorParam === 'access_denied' || errorParam === 'otp_expired') {
        setError('Link expirado ou já utilizado. Solicite um novo link de recuperação.');
      } else {
        setError(errorDescription || 'Link inválido.');
      }
      setState('invalid');
      return;
    }

    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const hashParams = hash ? new URLSearchParams(hash.slice(1)) : null;
    const accessToken = hashParams?.get('access_token');
    const refreshToken = hashParams?.get('refresh_token');
    const hasHashSession = accessToken && refreshToken;

    let cancelled = false;
    const client = createClient();

    (async () => {
      if (hasHashSession) {
        const { error: sessionError } = await client.auth.setSession({
          access_token: accessToken!,
          refresh_token: refreshToken!,
        });
        if (cancelled) return;
        if (sessionError) {
          setState('invalid');
          return;
        }
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', window.location.pathname);
        }
        setState('ready');
        return;
      }

      if (code) {
        const { error: exchangeError } = await client.auth.exchangeCodeForSession(code);
        if (cancelled) return;
        if (exchangeError) {
          setState('invalid');
          return;
        }
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', window.location.pathname);
        }
        setState('ready');
        return;
      }

      setState('invalid');
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const minLength = 6;
    if (password.length < minLength) {
      setError(`A senha deve ter no mínimo ${minLength} caracteres.`);
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);

    const { error: updateError } = await supabase.auth.updateUser({ password });

    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      setState('submit_error');
      return;
    }

    setState('success');
  };

  const goToLogin = () => router.push(`/${locale}/login`);

  if (state === 'validating') {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gov-blue-600 mb-4" aria-hidden />
        <p className="text-sm text-gray-600">Validando link...</p>
      </div>
    );
  }

  if (state === 'invalid') {
    return (
      <div>
        <h1 className="text-lg font-semibold text-gray-900 mb-1">Link inválido ou expirado</h1>
        <p className="text-sm text-gray-500 mb-6">
          Este link não pode ser usado. Solicite um novo link abaixo.
        </p>
        <Link
          href={`/${locale}/forgot-password`}
          className="inline-flex items-center justify-center w-full bg-gov-blue-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-gov-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gov-blue-500 focus:ring-offset-2"
        >
          Solicitar novo link
        </Link>
        <div className="pt-4 text-center">
          <Link href={`/${locale}/login`} className="text-sm text-gov-blue-600 hover:text-gov-blue-700 font-medium">
            Voltar para login
          </Link>
        </div>
      </div>
    );
  }

  if (state === 'success') {
    return (
      <div>
        <h1 className="text-lg font-semibold text-gray-900 mb-1">Senha redefinida</h1>
        <p className="text-sm text-gray-500 mb-6">
          Sua senha foi alterada com sucesso. Faça login com a nova senha.
        </p>
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm mb-5">
          Senha alterada. Você já pode entrar na sua conta.
        </div>
        <button
          type="button"
          onClick={goToLogin}
          className="w-full flex items-center justify-center gap-2 bg-gov-blue-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-gov-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gov-blue-500 focus:ring-offset-2"
        >
          Ir para login
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-1">Redefinir senha</h1>
      <p className="text-sm text-gray-500 mb-6">Digite sua nova senha e confirme para concluir.</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">Nova senha</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gov-blue-400 pointer-events-none" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-gray-200 bg-white placeholder:text-gray-400 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-gov-blue-400 hover:text-gov-blue-600 rounded"
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5">Confirmar senha</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gov-blue-400 pointer-events-none" />
            <input
              id="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-gray-200 bg-white placeholder:text-gray-400 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-gov-blue-400 hover:text-gov-blue-600 rounded"
              aria-label={showConfirm ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gov-blue-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-gov-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-gov-blue-500 focus:ring-offset-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Redefinindo...
            </>
          ) : (
            'Redefinir senha'
          )}
        </button>

        <div className="pt-2 text-center">
          <Link href={`/${locale}/login`} className="text-sm text-gov-blue-600 hover:text-gov-blue-700 font-medium">
            Voltar para login
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gov-blue-600 mb-4" aria-hidden />
          <p className="text-sm text-gray-600">Carregando...</p>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
