'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loader2, Plus, Building2 } from 'lucide-react';

interface TenantItem {
  id: number;
  name: string | null;
  slug: string;
  default_locale: string;
  supported_locales: string[];
  is_platform: boolean;
  brand: unknown;
  created_at: string;
  domain: string | null;
}

export default function PlatformPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const [items, setItems] = useState<TenantItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/platform/tenants')
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 403 ? 'Acesso negado' : 'Falha ao carregar');
        return res.json();
      })
      .then((data) => setItems(data.items ?? []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 text-gov-blue-500 animate-spin" aria-hidden />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-800 text-sm">
        {error}
      </div>
    );
  }

  const tenants = items.filter((t) => !t.is_platform);

  return (
    <div className="container-custom">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-xl font-bold text-gray-900">Prefeituras (Tenants)</h1>
        <Link
          href={`/${locale}/platform/tenants/new`}
          className="btn btn-primary inline-flex items-center gap-2"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Cadastrar Prefeitura
        </Link>
      </div>

      <div className="card overflow-hidden">
        {tenants.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Building2 className="h-12 w-12 mx-auto mb-3 text-gray-300" aria-hidden />
            <p className="text-sm">Nenhuma prefeitura cadastrada.</p>
            <Link
              href={`/${locale}/platform/tenants/new`}
              className="mt-3 inline-block text-sm text-gov-blue-600 hover:underline"
            >
              Cadastrar a primeira
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 font-semibold text-gray-900">Nome</th>
                  <th className="px-4 py-3 font-semibold text-gray-900">Slug</th>
                  <th className="px-4 py-3 font-semibold text-gray-900">Domínio</th>
                  <th className="px-4 py-3 font-semibold text-gray-900">Idioma</th>
                  <th className="px-4 py-3 font-semibold text-gray-900">Ações</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{t.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{t.slug}</td>
                    <td className="px-4 py-3 text-gray-600">{t.domain ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{t.default_locale}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/${locale}/platform/tenants/${t.id}`}
                        className="text-gov-blue-600 hover:underline font-medium"
                      >
                        Ver / Editar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
