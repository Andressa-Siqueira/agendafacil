'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2, Mail } from 'lucide-react';

interface TenantDetail {
  id: number;
  name: string | null;
  slug: string;
  default_locale: string;
  supported_locales: string[];
  is_platform: boolean;
  brand: Record<string, unknown> | null;
  created_at: string;
  domains: { id: number; domain: string; is_active: boolean; created_at: string }[];
}

export default function TenantDetailPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const id = params?.id as string;
  const [tenant, setTenant] = useState<TenantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [patching, setPatching] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/platform/tenants/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'Tenant não encontrado' : 'Falha ao carregar');
        return res.json();
      })
      .then(setTenant)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleDomainActive = async (domainId: number, isActive: boolean) => {
    setPatching(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/platform/tenants/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain_active: isActive }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage(data.error || 'Erro ao atualizar');
        return;
      }
      setTenant((t) =>
        t
          ? {
              ...t,
              domains: t.domains.map((d) =>
                d.id === domainId ? { ...d, is_active: isActive } : d
              ),
            }
          : null
      );
      setMessage(isActive ? 'Domínio ativado' : 'Domínio desativado');
    } finally {
      setPatching(false);
    }
  };

  const resendInvite = async () => {
    setResending(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/platform/tenants/${id}/resend-invite`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(data.error || 'Erro ao reenviar convite');
        return;
      }
      setMessage('Convite reenviado por e-mail');
    } finally {
      setResending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 text-gov-blue-500 animate-spin" aria-hidden />
      </div>
    );
  }

  if (error || !tenant) {
    return (
      <div className="container-custom">
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-800 text-sm">
          {error ?? 'Tenant não encontrado'}
        </div>
        <Link
          href={`/${locale}/platform`}
          className="mt-4 inline-block text-sm text-gov-blue-600 hover:underline"
        >
          Voltar à lista
        </Link>
      </div>
    );
  }

  const mainDomain = tenant.domains[0];

  return (
    <div className="container-custom">
      <Link
        href={`/${locale}/platform`}
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gov-blue-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar à lista
      </Link>

      {message && (
        <div className="mb-4 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
          {message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-xl font-bold text-gray-900">{tenant.name ?? tenant.slug}</h1>
      </div>

      <div className="space-y-6">
        <section className="card">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Dados gerais</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <dt className="text-gray-500">Slug</dt>
            <dd className="font-mono">{tenant.slug}</dd>
            <dt className="text-gray-500">Idioma padrão</dt>
            <dd>{tenant.default_locale}</dd>
            <dt className="text-gray-500">Idiomas suportados</dt>
            <dd>{tenant.supported_locales?.join(', ') ?? '—'}</dd>
          </dl>
        </section>

        <section className="card">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Domínios</h2>
          {tenant.domains.length === 0 ? (
            <p className="text-sm text-gray-500">Nenhum domínio cadastrado.</p>
          ) : (
            <ul className="space-y-2">
              {tenant.domains.map((d, idx) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <span className="font-mono text-sm">
                    {d.domain}
                    {idx === 0 && (
                      <span className="ml-2 text-xs text-gray-500">(principal)</span>
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        d.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {d.is_active ? 'Ativo' : 'Inativo'}
                    </span>
                    {idx === 0 && (
                      <button
                        type="button"
                        disabled={patching}
                        onClick={() => toggleDomainActive(d.id, !d.is_active)}
                        className="btn btn-sm btn-secondary"
                      >
                        {d.is_active ? 'Desativar' : 'Ativar'}
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Admin inicial</h2>
          <p className="text-sm text-gray-600 mb-3">
            Reenviar link de acesso por e-mail para o admin do tenant.
          </p>
          <button
            type="button"
            disabled={resending}
            onClick={resendInvite}
            className="btn btn-secondary inline-flex items-center gap-2"
          >
            {resending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Mail className="h-4 w-4" aria-hidden />
            )}
            Reenviar convite
          </button>
        </section>
      </div>
    </div>
  );
}
