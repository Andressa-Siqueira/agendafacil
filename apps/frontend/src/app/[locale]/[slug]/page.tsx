'use client';

import { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { LoginForm } from '@/components/auth/LoginForm';
import { TenantInfo } from '@/contexts/TenantContext';

export default function TenantLoginPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const locale = params?.locale as string;
  
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTenant = async () => {
      if (!slug) {
        setIsLoading(false);
        return;
      }

      try {
        const supabase = createClient();
        
        const { data, error: fetchError } = await supabase
          .from('master_tenant')
          .select('*')
          .eq('slug', slug)
          .eq('is_active', true)
          .single();

        if (fetchError || !data) {
          console.error('Tenant not found:', fetchError);
          setError('Tenant não encontrado');
          setIsLoading(false);
          return;
        }

        setTenant({
          id: data.id,
          name: data.name,
          slug: data.slug,
          is_active: data.is_active,
          is_platform: data.is_platform,
          default_locale: data.default_locale,
          supported_locales: data.supported_locales || [data.default_locale],
          timezone: data.timezone,
          brand_primary_color: data.brand_primary_color || '#3B82F6',
          logo_url: data.logo_url,
        });
      } catch (err) {
        console.error('Error fetching tenant:', err);
        setError('Erro ao carregar informações do tenant');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTenant();
  }, [slug]);

  if (isLoading) {
    return (
      <AuthLayout tenant={null} isLoading={true}>
        <div />
      </AuthLayout>
    );
  }

  if (error || !tenant) {
    return (
      <AuthLayout tenant={null}>
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Tenant não encontrado
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            O tenant "{slug}" não foi encontrado ou está inativo.
          </p>
          <a
            href="/pt-BR"
            className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Voltar para a página inicial
          </a>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout tenant={tenant}>
      <LoginForm tenant={tenant} />
    </AuthLayout>
  );
}
