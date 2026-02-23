export interface Tenant {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
  is_platform: boolean;
  default_locale: string;
  supported_locales: string[];
  timezone: string;
  brand_primary_color: string;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTenantInput {
  name: string;
  slug: string;
  is_active?: boolean;
  default_locale?: string;
  supported_locales?: string[];
  timezone?: string;
  brand_primary_color?: string;
  logo_url?: string | null;
}

export interface UpdateTenantInput {
  name?: string;
  slug?: string;
  is_active?: boolean;
  default_locale?: string;
  supported_locales?: string[];
  timezone?: string;
  brand_primary_color?: string;
  logo_url?: string | null;
}

export type TenantStatus = 'active' | 'inactive';

export const TIMEZONE_OPTIONS = [
  { value: 'America/Sao_Paulo', label: 'Brasília (GMT-3)' },
  { value: 'America/Manaus', label: 'Manaus (GMT-4)' },
  { value: 'America/Rio_Branco', label: 'Rio Branco (GMT-5)' },
  { value: 'America/Recife', label: 'Recife (GMT-3)' },
  { value: 'America/Belem', label: 'Belém (GMT-3)' },
  { value: 'America/Porto_Velho', label: 'Porto Velho (GMT-4)' },
  { value: 'America/Cuiaba', label: 'Cuiabá (GMT-4)' },
  { value: 'America/Campinas', label: 'Campinas (GMT-3)' },
  { value: 'America/Natal', label: 'Natal (GMT-3)' },
  { value: 'America/Goiania', label: 'Goiânia (GMT-3)' },
];

export const LOCALE_OPTIONS = [
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
];

export const DEFAULT_TENANT_VALUES: Partial<CreateTenantInput> = {
  is_active: true,
  default_locale: 'pt-BR',
  supported_locales: ['pt-BR'],
  timezone: 'America/Sao_Paulo',
  brand_primary_color: '#3B82F6',
  logo_url: null,
};

/**
 * Gera um slug a partir de uma string
 * Remove acentos, espaços e caracteres especiais
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
    .replace(/\s+/g, '-') // Substitui espaços por hifens
    .replace(/-+/g, '-') // Remove hifens duplicados
    .trim();
}

/**
 * Gera URL completa do tenant
 */
export function getTenantUrl(slug: string, locale: string = 'pt-BR'): string {
  return `http://localhost:3000/${slug}/${locale}`;
}
