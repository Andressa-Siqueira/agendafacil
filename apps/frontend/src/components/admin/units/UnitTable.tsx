'use client';

import { Edit2, Trash2, Phone, MapPin, Mail } from 'lucide-react';
import type { Unit } from '@/types/unit';

interface UnitTableProps {
  units: Unit[];
  onEdit: (unit: Unit) => void;
  onDelete: (unit: Unit) => void;
  isLoading?: boolean;
}

export function UnitTable({ units, onEdit, onDelete, isLoading = false }: UnitTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (units.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">
          Nenhuma unidade encontrada.
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          Clique em "Nova Unidade" para criar a primeira.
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
              Nome
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Contato
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Endereço
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          {units.map((unit) => (
            <tr key={unit.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {unit.name}
                  </span>
                  {unit.description && (
                    <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                      {unit.description}
                    </span>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex flex-col gap-1">
                  {unit.phone && (
                    <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                      <Phone className="h-3 w-3" />
                      {unit.phone}
                    </span>
                  )}
                  {unit.email && (
                    <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                      <Mail className="h-3 w-3" />
                      {unit.email}
                    </span>
                  )}
                  {!unit.phone && !unit.email && (
                    <span className="text-xs text-gray-400">-</span>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {unit.address_street || unit.address_city ? (
                  <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                    <MapPin className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate max-w-[200px]">
                      {[unit.address_street, unit.address_number, unit.address_neighborhood, unit.address_city]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </span>
                ) : (
                  <span className="text-xs text-gray-400">-</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    unit.is_active
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {unit.is_active ? 'Ativo' : 'Inativo'}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => onEdit(unit)}
                    disabled={isLoading}
                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
                    title="Editar"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDelete(unit)}
                    disabled={isLoading}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                    title={unit.is_active ? 'Desativar' : 'Ativar'}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
