import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Unit, UnitFilters, UnitSort, UnitsResponse } from '@/types/unit';

const supabase = createClient();

interface UseUnitsOptions {
  tenantId: number;
  filters?: UnitFilters;
  sort?: UnitSort;
  page?: number;
  pageSize?: number;
}

interface UseUnitsReturn {
  units: Unit[];
  count: number;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useUnits({
  tenantId,
  filters = {},
  sort = { field: 'name', direction: 'asc' },
  page = 1,
  pageSize = 10,
}: UseUnitsOptions): UseUnitsReturn {
  const [units, setUnits] = useState<Unit[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUnits = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('units')
        .select('*', { count: 'exact' })
        .eq('id_tenant', tenantId);

      // Apply filters
      if (filters.search) {
        query = query.ilike('name', `%${filters.search}%`);
      }
      if (filters.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active);
      }

      // Apply sorting
      query = query.order(sort.field, { ascending: sort.direction === 'asc' });

      // Apply pagination
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error: fetchError, count: totalCount } = await query;

      if (fetchError) throw fetchError;

      setUnits(data as Unit[]);
      setCount(totalCount || 0);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching units:', err);
    } finally {
      setLoading(false);
    }
  }, [tenantId, filters, sort, page, pageSize]);

  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  return {
    units,
    count,
    loading,
    error,
    refetch: fetchUnits,
  };
}

// Hook for creating a unit
interface UseCreateUnitOptions {
  tenantId: number;
}

interface UseCreateUnitReturn {
  createUnit: (data: Partial<Unit>) => Promise<Unit | null>;
  loading: boolean;
  error: Error | null;
}

export function useCreateUnit({ tenantId }: UseCreateUnitOptions): UseCreateUnitReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const createUnit = async (data: Partial<Unit>): Promise<Unit | null> => {
    try {
      setLoading(true);
      setError(null);

      const { data: unit, error: insertError } = await supabase
        .from('units')
        .insert({
          ...data,
          id_tenant: tenantId,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      return unit as Unit;
    } catch (err) {
      setError(err as Error);
      console.error('Error creating unit:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { createUnit, loading, error };
}

// Hook for updating a unit
interface UseUpdateUnitReturn {
  updateUnit: (id: number, data: Partial<Unit>) => Promise<Unit | null>;
  loading: boolean;
  error: Error | null;
}

export function useUpdateUnit(): UseUpdateUnitReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const updateUnit = async (id: number, data: Partial<Unit>): Promise<Unit | null> => {
    try {
      setLoading(true);
      setError(null);

      const { data: unit, error: updateError } = await supabase
        .from('units')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;

      return unit as Unit;
    } catch (err) {
      setError(err as Error);
      console.error('Error updating unit:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { updateUnit, loading, error };
}

// Hook for deleting (soft delete) a unit
interface UseDeleteUnitReturn {
  deleteUnit: (id: number) => Promise<boolean>;
  loading: boolean;
  error: Error | null;
}

export function useDeleteUnit(): UseDeleteUnitReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const deleteUnit = async (id: number): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);

      // Soft delete - set is_active to false
      const { error: deleteError } = await supabase
        .from('units')
        .update({ is_active: false })
        .eq('id', id);

      if (deleteError) throw deleteError;

      return true;
    } catch (err) {
      setError(err as Error);
      console.error('Error deleting unit:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { deleteUnit, loading, error };
}
