'use client';

import { useState, useEffect } from 'react';
import { 
  Tenant, 
  CreateTenantInput, 
  TIMEZONE_OPTIONS, 
  LOCALE_OPTIONS, 
  slugify,
  getTenantUrl 
} from '@/types/tenant';

interface TenantFormProps {
  tenant?: Tenant | null;
  onSubmit: (data: CreateTenantInput) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function TenantForm({ tenant, onSubmit, onCancel, isSubmitting = false }: TenantFormProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [timezone, setTimezone] = useState('America/Sao_Paulo');
  const [defaultLocale, setDefaultLocale] = useState('pt-BR');
  const [supportedLocales, setSupportedLocales] = useState<string[]>(['pt-BR']);
  const [brandColor, setBrandColor] = useState('#3B82F6');
  const [logoUrl, setLogoUrl] = useState('');
  
  // Preview URL
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (tenant) {
      setName(tenant.name);
      setSlug(tenant.slug);
      setIsActive(tenant.is_active);
      setTimezone(tenant.timezone);
      setDefaultLocale(tenant.default_locale);
      setSupportedLocales(tenant.supported_locales || ['pt-BR']);
      setBrandColor(tenant.brand_primary_color || '#3B82F6');
      setLogoUrl(tenant.logo_url || '');
    }
  }, [tenant]);

  useEffect(() => {
    if (slug) {
      setPreviewUrl(getTenantUrl(slug, defaultLocale));
    }
  }, [slug, defaultLocale]);

  const handleNameChange = (value: string) => {
    setName(value);
    // Auto-generate slug only when creating new tenant
    if (!tenant) {
      setSlug(slugify(value));
    }
  };

  const handleSupportedLocalesToggle = (locale: string) => {
    setSupportedLocales(prev => {
      if (prev.includes(locale)) {
        return prev.filter(l => l !== locale);
      }
      return [...prev, locale];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      slug,
      is_active: isActive,
      timezone,
      default_locale: defaultLocale,
      supported_locales: supportedLocales,
      brand_primary_color: brandColor,
      logo_url: logoUrl || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Nome do Tenant */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Nome do Tenant <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          placeholder="Prefeitura de Manaus"
        />
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Nome oficial do cliente/organização
        </p>
      </div>

      {/* Slug */}
      <div>
        <label htmlFor="slug" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Slug <span className="text-red-500">*</span>
        </label>
        <div className="mt-1 flex rounded-md shadow-sm">
          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-sm">
            localhost:3000/
          </span>
          <input
            id="slug"
            type="text"
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            required
            className="flex-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
            placeholder="prefeitura-manaus"
          />
        </div>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Identificador único na URL
        </p>
      </div>

      {/* Preview URL */}
      {previewUrl && (
        <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            URL de acesso:
          </p>
          <p className="text-sm text-blue-600 dark:text-blue-400 font-mono break-all">
            {previewUrl}
          </p>
        </div>
      )}

      {/* Timezone */}
      <div>
        <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Timezone
        </label>
        <select
          id="timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
        >
          {TIMEZONE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Idioma Padrão */}
      <div>
        <label htmlFor="defaultLocale" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Idioma Padrão
        </label>
        <select
          id="defaultLocale"
          value={defaultLocale}
          onChange={(e) => setDefaultLocale(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
        >
          {LOCALE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Idiomas Suportados */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Idiomas Suportados
        </label>
        <div className="flex flex-wrap gap-2">
          {LOCALE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleSupportedLocalesToggle(option.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                supportedLocales.includes(option.value)
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cor Principal */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Cor Principal
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={brandColor}
            onChange={(e) => setBrandColor(e.target.value)}
            className="w-14 h-10 border border-gray-300 dark:border-gray-600 rounded cursor-pointer"
          />
          <input
            type="text"
            value={brandColor}
            onChange={(e) => setBrandColor(e.target.value)}
            className="w-28 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white text-sm"
          />
          <div
            className="w-10 h-10 rounded-lg border border-gray-300 dark:border-gray-600"
            style={{ backgroundColor: brandColor }}
          />
        </div>
      </div>

      {/* Logo URL */}
      <div>
        <label htmlFor="logoUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          URL do Logo
        </label>
        <input
          id="logoUrl"
          type="url"
          value={logoUrl}
          onChange={(e) => setLogoUrl(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          placeholder="https://exemplo.com/logo.png"
        />
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          URL pública da imagem do logo (opcional)
        </p>
      </div>

      {/* Status */}
      <div className="flex items-center">
        <input
          id="isActive"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
        />
        <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
          Tenant Ativo
        </label>
      </div>

      {/* Botões */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !name || !slug}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Salvando...' : tenant ? 'Atualizar' : 'Criar Tenant'}
        </button>
      </div>
    </form>
  );
}
