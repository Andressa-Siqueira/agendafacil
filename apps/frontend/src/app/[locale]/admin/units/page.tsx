'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Plus, Search, Building2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { UnitTable } from '@/components/admin/units/UnitTable';
import { UnitDialog } from '@/components/admin/units/UnitDialog';
import type { Unit, UnitFormData } from '@/types/unit';

export default function AdminUnitsPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const supabase = createClient();
  
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Get tenant ID from localStorage or use default
  const tenantId = typeof window !== 'undefined' 
    ? parseInt(localStorage.getItem('tenant_id') || '1', 10)
    : 1;

  const fetchUnits = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('units')
        .select('*')
        .eq('id_tenant', tenantId)
        .order('name', { ascending: true });

      if (fetchError) throw fetchError;

      setUnits(data as Unit[] || []);
    } catch (err) {
      console.error('Error fetching units:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar unidades');
    } finally {
      setLoading(false);
    }
  }, [supabase, tenantId]);

  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = () => {
    setSelectedUnit(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (unit: Unit) => {
    setSelectedUnit(unit);
    setIsDialogOpen(true);
  };

  const handleDelete = async (unit: Unit) => {
    if (!confirm(`Tem certeza que deseja ${unit.is_active ? 'desativar' : 'ativar'} a unidade "${unit.name}"?`)) {
      return;
    }

    try {
      const { error: deleteError } = await supabase
        .from('units')
        .update({ is_active: !unit.is_active })
        .eq('id', unit.id);

      if (deleteError) throw deleteError;

      showToast(`Unidade ${unit.is_active ? 'desativada' : 'ativada'} com sucesso!`, 'success');
      fetchUnits();
    } catch (err) {
      console.error('Error toggling unit:', err);
      showToast(err instanceof Error ? err.message : 'Erro ao processar', 'error');
    }
  };

  const handleSubmit = async (data: UnitFormData) => {
    try {
      setIsSubmitting(true);

      if (selectedUnit) {
        // Update
        const { error: updateError } = await supabase
          .from('units')
          .update(data)
          .eq('id', selectedUnit.id);

        if (updateError) throw updateError;
        
        showToast('Unidade atualizada com sucesso!', 'success');
      } else {
        // Create
        const { error: insertError } = await supabase
          .from('units')
          .insert({
            ...data,
            id_tenant: tenantId,
          });

        if (insertError) throw insertError;
        
        showToast('Unidade criada com sucesso!', 'success');
      }

      setIsDialogOpen(false);
      fetchUnits();
    } catch (err) {
      console.error('Error saving unit:', err);
      showToast(err instanceof Error ? err.message : 'Erro ao salvar', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedUnit(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Unidades
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie as unidades da sua organização
          </p>
        </div>
        
        <button
          onClick={handleCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nova Unidade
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
            Unidades
          </li>
        </ol>
      </nav>

      {/* Error message */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <UnitTable
          units={units}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isLoading={loading}
        />
      </div>

      {/* Dialog */}
      <UnitDialog
        isOpen={isDialogOpen}
        unit={selectedUnit}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg ${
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
