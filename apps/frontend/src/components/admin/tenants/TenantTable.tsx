'use client';

import { useRouter } from 'next/navigation';
import { Edit2, Trash2, ExternalLink, Calendar, Clock } from 'lucide-react';
import type { Tenant } from '@/types/tenant';
import { getTenantUrl } from '@/types/tenant';

interface TenantTableProps {
  tenants: Tenant[];
  onEdit: (tenant: Tenant) => void;
  onDelete: (tenant: Tenant) => void;
  isLoading?: boolean;
}

export function TenantTable({ tenants, onEdit, onDelete, isLoading = false }: TenantTableProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (tenants.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">
          Nenhum tenant encontrado.
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          Clique em "Novo Tenant" para criar o primeiro.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Tenant
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              URL
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Configurações
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Criado em
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          {tenants.map((tenant) => (
            <tr key={tenant.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
              {/* Tenant Info */}
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div 
                    className="flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: tenant.brand_primary_color || '#3B82F6' }}
                  >
                    {tenant.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {tenant.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {tenant.is_platform && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 mr-1">
                          Plataforma
                        </span>
                      )}
                      {tenant.slug}
                    </div>
                  </div>
                </div>
              </td>

              {/* URL */}
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-600 dark:text-gray-300 font-mono">
                  {getTenantUrl(tenant.slug, tenant.default_locale)}
                </div>
              </td>

              {/* Configurações */}
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex flex-col gap-1">
                  <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                    <Clock className="h-3 w-3" />
                    {tenant.timezone}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                    <Calendar className="h-3 w-3" />
                    {tenant.default_locale}
                  </span>
                </div>
              </td>

              {/* Status */}
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    tenant.is_active
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {tenant.is_active ? 'Ativo' : 'Inativo'}
                </span>
              </td>

              {/* Criado em */}
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {new Date(tenant.created_at).toLocaleDateString('pt-BR')}
                </span>
              </td>

              {/* Ações */}
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end gap-2">
                  {/* Botão Acessar */}
                  {tenant.is_active && !tenant.is_platform && (
                    <button
                      onClick={() => router.push(`/${tenant.slug}/${tenant.default_locale}`)}
                      className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                      title="Acessar Tenant"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  )}
                  
                  {/* Botão Editar */}
                  <button
                    onClick={() => onEdit(tenant)}
                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  
                  {/* Botão Excluir */}
                  {!tenant.is_platform && (
                    <button
                      onClick={() => onDelete(tenant)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
