/**
 * Tipos TypeScript para Unidade
 */

export interface Unit {
  id: number;
  id_tenant: number;
  name: string | null;
  description: string | null;
  phone: string | null;
  email: string | null;
  address_zipcode: string | null;
  address_street: string | null;
  address_number: string | null;
  address_complement: string | null;
  address_neighborhood: string | null;
  address_city: string | null;
  address_state: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UnitFormData {
  name: string;
  description: string;
  phone: string;
  email: string;
  address_zipcode: string;
  address_street: string;
  address_number: string;
  address_complement: string;
  address_neighborhood: string;
  address_city: string;
  address_state: string;
  is_active: boolean;
}

export interface UnitFilters {
  search?: string;
  is_active?: boolean;
}

export type UnitSortField = 'name' | 'created_at' | 'updated_at';
export type SortDirection = 'asc' | 'desc';

export interface UnitSort {
  field: UnitSortField;
  direction: SortDirection;
}

export interface UnitsResponse {
  data: Unit[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
