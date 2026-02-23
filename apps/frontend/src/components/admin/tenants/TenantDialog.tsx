'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { Tenant, CreateTenantInput } from '@/types/tenant';
import { TenantForm } from './TenantForm';

interface TenantDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTenantInput) => Promise<void>;
  tenant?: Tenant | null;
  isSubmitting?: boolean;
}

export function TenantDialog({ 
  open, 
  onClose, 
  onSubmit, 
  tenant, 
  isSubmitting = false 
}: TenantDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div 
          className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {tenant ? 'Editar Tenant' : 'Novo Tenant'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <TenantForm
              tenant={tenant}
              onSubmit={async (data) => {
                await onSubmit(data);
              }}
              onCancel={onClose}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
