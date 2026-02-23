'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Plus, Building2, CheckCircle, XCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TenantTable } from '@/components/admin/tenants/TenantTable';
import { TenantDialog } from '@/components/admin/tenants/TenantDialog';
import { Tenant, CreateTenantInput } from '@/types/tenant';
import { getTenantUrl } from '@/types/tenant';

export default function AdminTenantsPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const supabase = createClient();
  
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // Access tenant state
  const [accessTenant, setAccessTenant] = useState<Tenant | null>(null);

  const fetchTenants = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('master_tenant')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setTenants(data as Tenant[] || []);
    } catch (err) {
      console.error('Error fetching tenants:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar tenants');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = () => {
    setSelectedTenant(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setIsDialogOpen(true);
  };

  const handleDelete = async (tenant: Tenant) => {
    if (!confirm(`Tem certeza que deseja excluir o tenant "${tenant.name}"? Esta ação não pode ser desfeita.`)) {
      return;
    }

    try {
      const { error: deleteError } = await supabase
        .from('master_tenant')
        .delete()
        .eq('id', tenant.id);

      if (deleteError) throw deleteError;

      showToast('Tenant excluído com sucesso!', 'success');
      fetchTenants();
    } catch (err) {
      console.error('Error deleting tenant:', err);
      showToast(err instanceof Error ? err.message : 'Erro ao excluir', 'error');
    }
  };

  const handleSubmit = async (data: CreateTenantInput) => {
    try {
      setIsSubmitting(true);

      if (selectedTenant) {
        // Update
        const { error: updateError } = await supabase
          .from('master_tenant')
          .update({
            name: data.name,
            slug: data.slug,
            is_active: data.is_active,
            default_locale: data.default_locale,
            supported_locales: data.supported_locales,
            timezone: data.timezone,
            brand_primary_color: data.brand_primary_color,
            logo_url: data.logo_url,
          })
          .eq('id', selectedTenant.id);

        if (updateError) throw updateError;
        
        showToast('Tenant atualizado com sucesso!', 'success');
      } else {
        // Create
        const { error: insertError } = await supabase
          .from('master_tenant')
          .insert({
            name: data.name,
            slug: data.slug,
            is_active: data.is_active ?? true,
            is_platform: false,
            default_locale: data.default_locale ?? 'pt-BR',
            supported_locales: data.supported_locales ?? ['pt-BR'],
            timezone: data.timezone ?? 'America/Sao_Paulo',
            brand_primary_color: data.brand_primary_color ?? '#3B82F6',
            logo_url: data.logo_url ?? null,
          });

        if (insertError) throw insertError;
        
        showToast('Tenant criado com sucesso!', 'success');
        
        // Show access button after creation
        const newSlug = data.slug;
        const newLocale = data.default_locale ?? 'pt-BR';
        setAccessTenant({
          id: 0,
          name: data.name,
          slug: newSlug,
          is_active: true,
          is_platform: false,
          default_locale: newLocale,
          supported_locales: data.supported_locales ?? ['pt-BR'],
          timezone: data.timezone ?? 'America/Sao_Paulo',
          brand_primary_color: data.brand_primary_color ?? '#3B82F6',
          logo_url: data.logo_url ?? null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }

      setIsDialogOpen(false);
      fetchTenants();
    } catch (err) {
      console.error('Error saving tenant:', err);
      showToast(err instanceof Error ? err.message : 'Erro ao salvar', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedTenant(null);
    setAccessTenant(null);
  };

  const handleAccessTenant = (tenant: Tenant) => {
    router.push(`/${tenant.slug}/${tenant.default_locale}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Tenants
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie os clientes da plataforma SaaS
          </p>
        </div>
        
        <button
          onClick={handleCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Novo Tenant
        </button>
      </div>

      {/* Breadcrumb */}
      <nav className="text-sm">
        <ol className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
          <li>
            <a href={`/${locale}/admin`} className="hover:text-blue-600">
              Dashboard
            </a>
          </li>
          <li>/</li>
          <li className="text-gray-900 dark:text-white font-medium">
            Tenants
          </li>
        </ol>
      </nav>

      {/* Error message */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Success message with access button */}
      {accessTenant && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                Tenant criado com sucesso!
              </p>
              <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                URL: {getTenantUrl(accessTenant.slug, accessTenant.default_locale)}
              </p>
            </div>
            <button
              onClick={() => handleAccessTenant(accessTenant)}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
            >
              <CheckCircle className="h-4 w-4" />
              Acessar Tenant
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <TenantTable
          tenants={tenants}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isLoading={loading}
        />
      </div>

      {/* Dialog */}
      <TenantDialog
        open={isDialogOpen}
        tenant={selectedTenant}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg z-50 ${
          toast.type === 'success' 
            ? 'bg-green-600 text-white' 
            : 'bg-red-600 text-white'
        }`}>
          <p className="text-sm font-medium">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
