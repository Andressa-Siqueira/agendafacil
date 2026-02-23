'use client';

import { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface TenantContextValue {
  tenant: TenantInfo | null;
  isLoading: boolean;
  isPlatform: boolean;
  tenantId: number | null;
}

export interface TenantInfo {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
  is_platform: boolean;
  default_locale: string;
  supported_locales: string[];
  timezone: string;
  brand_primary_color: string;
  logo_url: string | null;
}

const TenantContext = createContext<TenantContextValue>({
  tenant: null,
  isLoading: true,
  isPlatform: false,
  tenantId: null,
});

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlatform, setIsPlatform] = useState(false);
  const [tenantId, setTenantId] = useState<number | null>(null);

  useEffect(() => {
    // Get tenant info from headers (set by middleware)
    const fetchTenantInfo = async () => {
      try {
        // Try to get from headers
        const tenantIdHeader = await getTenantIdFromHeaders();
        const tenantSlugHeader = await getTenantSlugFromHeaders();
        
        if (tenantIdHeader && tenantSlugHeader) {
          const supabase = createClient();
          
          const { data: tenantData, error } = await supabase
            .from('master_tenant')
            .select('*')
            .eq('id', parseInt(tenantIdHeader))
            .single();
          
          if (!error && tenantData) {
            setTenant({
              id: tenantData.id,
              name: tenantData.name,
              slug: tenantData.slug,
              is_active: tenantData.is_active,
              is_platform: tenantData.is_platform,
              default_locale: tenantData.default_locale,
              supported_locales: tenantData.supported_locales || [tenantData.default_locale],
              timezone: tenantData.timezone,
              brand_primary_color: tenantData.brand_primary_color || '#3B82F6',
              logo_url: tenantData.logo_url,
            });
            setTenantId(tenantData.id);
            setIsPlatform(tenantData.is_platform);
          }
        }
      } catch (error) {
        console.error('Error fetching tenant info:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTenantInfo();
  }, []);

  return (
    <TenantContext.Provider
      value={{
        tenant,
        isLoading,
        isPlatform,
        tenantId,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  return useContext(TenantContext);
}

// Helper functions to get tenant info from headers
async function getTenantIdFromHeaders(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  
  // Try to get from response headers
  try {
    const headers = await fetch('/api/tenant-info').then(r => r.headers);
    return headers.get('x-tenant-id');
  } catch {
    // Fallback to cookie or localStorage
    return localStorage.getItem('tenant_id');
  }
}

async function getTenantSlugFromHeaders(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  
  try {
    const headers = await fetch('/api/tenant-info').then(r => r.headers);
    return headers.get('x-tenant-slug');
  } catch {
    return localStorage.getItem('tenant_slug');
  }
}

// Server-side function to get tenant from URL
export function getTenantFromUrl(pathname: string): { tenantSlug: string | null; locale: string; isTenant: boolean } {
  const segments = pathname.split('/').filter(Boolean);
  const validLocales = ['pt-BR', 'en'];
  
  // Format: /{tenantSlug}/{locale}/... or /{locale}/...
  if (segments.length >= 2) {
    const firstSegment = segments[0];
    const secondSegment = segments[1];
    
    // Check if first segment is a locale (platform/master)
    if (validLocales.includes(firstSegment)) {
      return {
        tenantSlug: null,
        locale: firstSegment,
        isTenant: false,
      };
    }
    
    // Check if second segment is a locale (tenant)
    if (validLocales.includes(secondSegment)) {
      return {
        tenantSlug: firstSegment,
        locale: secondSegment,
        isTenant: true,
      };
    }
  }
  
  // Default
  return {
    tenantSlug: null,
    locale: 'pt-BR',
    isTenant: false,
  };
}
