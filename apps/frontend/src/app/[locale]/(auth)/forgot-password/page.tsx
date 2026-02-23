'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    // Use window.location.origin for client-side redirect to ensure correct URL
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const redirectTo = `${origin}/${locale}/reset-password`;

    const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    setSuccess(true);
  };

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-1">Recuperar senha</h1>
      <p className="text-sm text-gray-500 mb-6">
        Informe seu e-mail e enviaremos um link para redefinir sua senha.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            Verifique seu e-mail. Enviamos um link para redefinir sua senha.
          </div>
        )}

        {!success && (
          <>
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

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gov-blue-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-gov-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                'Enviar link de recuperação'
              )}
            </button>
          </>
        )}

        <div className="pt-2 text-center">
          <Link
            href={`/${locale}/login`}
            className="text-sm text-gov-blue-600 hover:text-gov-blue-700 font-medium"
          >
            Voltar para login
          </Link>
        </div>
      </form>
    </div>
  );
}
