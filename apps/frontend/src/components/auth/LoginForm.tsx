'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TenantInfo } from '@/contexts/TenantContext';

interface LoginFormProps {
  tenant?: TenantInfo | null;
  onLoginSuccess?: (user: any) => void;
}

export function LoginForm({ tenant, onLoginSuccess }: LoginFormProps) {
  const router = useRouter();
  const supabase = createClient();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get branding from tenant or use default
  const brandColor = tenant?.brand_primary_color || '#3B82F6';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Step 1: Authenticate with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      if (!authData.user) {
        setError('Erro ao fazer login. Tente novamente.');
        setIsLoading(false);
        return;
      }

      // Step 2: If tenant context, validate access
      if (tenant) {
        const { data: accessData, error: accessError } = await supabase
          .from('master_security_user')
          .select('*')
          .eq('auth_user_id', authData.user.id)
          .eq('id_tenant', tenant.id)
          .eq('is_active', true)
          .single();

        if (accessError || !accessData) {
          // User doesn't have access to this tenant
          await supabase.auth.signOut();
          setError('Você não possui acesso a este ambiente.');
          setIsLoading(false);
          return;
        }

        // Save tenant info to localStorage for client-side access
        localStorage.setItem('tenant_id', String(tenant.id));
        localStorage.setItem('tenant_slug', tenant.slug);
        
        // Redirect to tenant dashboard
        router.push(`/${tenant.slug}/${tenant.default_locale}/dashboard`);
      } else {
        // Platform/Master login - validate admin role
        const { data: platformUser, error: platformError } = await supabase
          .from('master_security_user')
          .select('*, master_tenant(*)')
          .eq('auth_user_id', authData.user.id)
          .eq('is_active', true)
          .in('role', ['SUPER_ADMIN', 'ADMIN'])
          .single();

        if (platformError || !platformUser) {
          await supabase.auth.signOut();
          setError('Você não possui acesso à área administrativa.');
          setIsLoading(false);
          return;
        }

        // Platform uses pt-BR as default locale
        const locale = 'pt-BR';
        
        // Redirect to admin dashboard
        router.push(`/${locale}/admin`);
      }

      if (onLoginSuccess) {
        onLoginSuccess(authData.user);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Erro ao fazer login. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-gray-800 py-8 px-6 shadow-xl rounded-2xl border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {tenant ? `Entrar em ${tenant.name}` : 'Área Administrativa'}
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {tenant 
              ? 'Digite suas credenciais para acessar o ambiente do cliente'
              : 'Digite suas credenciais de administrador'
            }
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              {error === 'Você não possui acesso a este ambiente.' && (
                <button
                  onClick={() => router.push('/')}
                  className="mt-2 text-sm font-medium text-red-600 dark:text-red-400 hover:underline"
                >
                  Voltar para a página inicial
                </button>
              )}
            </div>
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              E-mail
            </label>
            <div className="mt-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 dark:bg-gray-700 dark:text-white"
                style={{ '--tw-ring-color': brandColor } as any}
                placeholder="seu@email.com"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Senha
            </label>
            <div className="mt-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="block w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 dark:bg-gray-700 dark:text-white"
                style={{ '--tw-ring-color': brandColor } as any}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-500" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400 hover:text-gray-500" />
                )}
              </button>
            </div>
          </div>

          {/* Remember me & Forgot password */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                className="h-4 w-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                Lembrar-me
              </label>
            </div>
            <div className="text-sm">
              <a
                href={tenant 
                  ? `/${tenant.slug}/${tenant.default_locale}/forgot-password` 
                  : '/pt-BR/forgot-password'}
                className="font-medium hover:underline"
                style={{ color: brandColor }}
              >
                Esqueceu a senha?
              </a>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            style={{ backgroundColor: brandColor }}
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5 mr-2" />
                Entrando...
              </>
            ) : (
              'Entrar'
            )}
          </button>
        </form>

        {/* Footer */}
        {!tenant && (
          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Não tem uma conta?{' '}
            <a href="#" className="font-medium hover:underline" style={{ color: brandColor }}>
              Entre em contato
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
