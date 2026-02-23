'use client';

import { ReactNode } from 'react';
import { TenantInfo } from '@/contexts/TenantContext';

interface AuthLayoutProps {
  children: ReactNode;
  tenant?: TenantInfo | null;
  isLoading?: boolean;
}

export function AuthLayout({ children, tenant, isLoading = false }: AuthLayoutProps) {
  // Get branding from tenant or use default
  const brandColor = tenant?.brand_primary_color || '#3B82F6';
  const logoUrl = tenant?.logo_url || null;
  const tenantName = tenant?.name || 'AgendaFácil';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header with logo */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-3">
              {/* Logo */}
              {logoUrl ? (
                <img 
                  src={logoUrl} 
                  alt={tenantName} 
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <div 
                  className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                  style={{ backgroundColor: brandColor }}
                >
                  A
                </div>
              )}
              <span 
                className="text-xl font-bold text-gray-900 dark:text-white"
                style={{ color: brandColor }}
              >
                {tenantName}
              </span>
            </div>
            
            {/* Language selector could go here */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {tenant ? 'Ambiente do Cliente' : 'Plataforma Master'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: brandColor }}></div>
          </div>
        ) : (
          children
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} {tenantName}. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
