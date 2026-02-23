'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Tenant, CreateTenantInput, UpdateTenantInput } from '@/types/tenant';

export function useTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTenants = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const supabase = createClient();
      
      const { data, error: fetchError } = await supabase
        .from('master_tenant')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (fetchError) throw fetchError;
      
      setTenants(data || []);
    } catch (err) {
      console.error('Error fetching tenants:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar tenants');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    tenants,
    isLoading,
    error,
    fetchTenants,
  };
}

export function useCreateTenant() {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTenant = useCallback(async (input: CreateTenantInput) => {
    setIsCreating(true);
    setError(null);
    
    try {
      const supabase = createClient();
      
      const { data, error: createError } = await supabase
        .from('master_tenant')
        .insert({
          name: input.name,
          slug: input.slug,
          is_active: input.is_active ?? true,
          is_platform: false, // Novos tenants não são platform
          default_locale: input.default_locale ?? 'pt-BR',
          supported_locales: input.supported_locales ?? ['pt-BR'],
          timezone: input.timezone ?? 'America/Sao_Paulo',
          brand_primary_color: input.brand_primary_color ?? '#3B82F6',
          logo_url: input.logo_url ?? null,
        })
        .select()
        .single();
      
      if (createError) throw createError;
      
      return { data, error: null };
    } catch (err) {
      console.error('Error creating tenant:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar tenant';
      setError(errorMessage);
      return { data: null, error: errorMessage };
    } finally {
      setIsCreating(false);
    }
  }, []);

  return {
    createTenant,
    isCreating,
    error,
  };
}

export function useUpdateTenant() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateTenant = useCallback(async (id: number, input: UpdateTenantInput) => {
    setIsUpdating(true);
    setError(null);
    
    try {
      const supabase = createClient();
      
      const updateData: Record<string, unknown> = {};
      
      if (input.name !== undefined) updateData.name = input.name;
      if (input.slug !== undefined) updateData.slug = input.slug;
      if (input.is_active !== undefined) updateData.is_active = input.is_active;
      if (input.default_locale !== undefined) updateData.default_locale = input.default_locale;
      if (input.supported_locales !== undefined) updateData.supported_locales = input.supported_locales;
      if (input.timezone !== undefined) updateData.timezone = input.timezone;
      if (input.brand_primary_color !== undefined) updateData.brand_primary_color = input.brand_primary_color;
      if (input.logo_url !== undefined) updateData.logo_url = input.logo_url;
      
      const { data, error: updateError } = await supabase
        .from('master_tenant')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      
      return { data, error: null };
    } catch (err) {
      console.error('Error updating tenant:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar tenant';
      setError(errorMessage);
      return { data: null, error: errorMessage };
    } finally {
      setIsUpdating(false);
    }
  }, []);

  return {
    updateTenant,
    isUpdating,
    error,
  };
}

export function useDeleteTenant() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteTenant = useCallback(async (id: number) => {
    setIsDeleting(true);
    setError(null);
    
    try {
      const supabase = createClient();
      
      const { error: deleteError } = await supabase
        .from('master_tenant')
        .delete()
        .eq('id', id);
      
      if (deleteError) throw deleteError;
      
      return { error: null };
    } catch (err) {
      console.error('Error deleting tenant:', err);
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir tenant';
      setError(errorMessage);
      return { error: errorMessage };
    } finally {
      setIsDeleting(false);
    }
  }, []);

  return {
    deleteTenant,
    isDeleting,
    error,
  };
}
