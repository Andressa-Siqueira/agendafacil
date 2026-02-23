'use client';

import { useEffect, useState } from 'react';
import { useParams, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { LoginForm } from '@/components/auth/LoginForm';
import { TenantInfo } from '@/contexts/TenantContext';

export default function LocalePage() {
  const params = useParams();
  const pathname = usePathname();
  const locale = (params?.locale as string) || 'pt-BR';
  
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkTenant = async () => {
      // Parse the URL to check if this is a tenant route
      // Format: /{tenantSlug}/{locale} or just /{locale}
      const segments = pathname.split('/').filter(Boolean);
      const validLocales = ['pt-BR', 'en'];
      
      // If first segment is a valid locale, it's a platform route
      // If second segment is a valid locale, it's a tenant route
      let tenantSlug: string | null = null;
      
      if (segments.length >= 2) {
        const firstSegment = segments[0];
        const secondSegment = segments[1];
        
        if (!validLocales.includes(firstSegment) && validLocales.includes(secondSegment)) {
          tenantSlug = firstSegment;
        }
      }

      // If no tenant slug, this is a platform route
      if (!tenantSlug) {
        setIsLoading(false);
        return;
      }

      // This is a tenant route - fetch tenant data
      try {
        const supabase = createClient();
        
        const { data, error: fetchError } = await supabase
          .from('master_tenant')
          .select('*')
          .eq('slug', tenantSlug)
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

    checkTenant();
  }, [pathname]);

  if (isLoading) {
    return (
      <AuthLayout tenant={null} isLoading={true}>
        <div />
      </AuthLayout>
    );
  }

  if (error) {
    return (
      <AuthLayout tenant={null}>
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Erro
          </h2>
          <p className="text-gray-500 dark:text-gray-400">{error}</p>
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
