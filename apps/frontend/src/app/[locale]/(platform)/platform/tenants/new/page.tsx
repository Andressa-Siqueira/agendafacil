'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function NewTenantPage() {
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    domain: '',
    default_locale: 'pt-BR',
    admin_email: '',
    admin_name: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/platform/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim().toLowerCase().replace(/\s+/g, '-'),
          domain: form.domain.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0],
          default_locale: form.default_locale,
          supported_locales: [form.default_locale],
          admin_email: form.admin_email.trim().toLowerCase(),
          admin_name: form.admin_name.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || `Erro ${res.status}`);
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push(`/${locale}/platform`), 1500);
    } catch {
      setError('Erro ao enviar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const slugFromName = form.name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

  return (
    <div className="container-custom">
      <Link
        href={`/${locale}/platform`}
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gov-blue-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar à lista
      </Link>
      <h1 className="text-xl font-bold text-gray-900 mb-6">Cadastrar Prefeitura</h1>

      {success && (
        <div className="mb-4 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
          Prefeitura criada. Convite enviado por e-mail ao admin. Redirecionando…
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card max-w-xl space-y-4">
        <div className="input-wrapper">
          <label htmlFor="name" className="input-label">
            Nome da prefeitura *
          </label>
          <input
            id="name"
            type="text"
            required
            className="input"
            value={form.name}
            onChange={(e) =>
              setForm((f) => ({ ...f, name: e.target.value }))
            }
            placeholder="Ex.: Prefeitura de São Paulo"
          />
        </div>
        <div className="input-wrapper">
          <label htmlFor="slug" className="input-label">
            Slug (identificador único) *
          </label>
          <input
            id="slug"
            type="text"
            required
            className="input font-mono text-sm"
            value={form.slug || slugFromName}
            onChange={(e) =>
              setForm((f) => ({ ...f, slug: e.target.value.replace(/\s+/g, '-').toLowerCase() }))
            }
            placeholder="Ex.: sao-paulo"
          />
          {slugFromName && !form.slug && (
            <p className="text-xs text-gray-500 mt-1">Sugestão: {slugFromName}</p>
          )}
        </div>
        <div className="input-wrapper">
          <label htmlFor="domain" className="input-label">
            Domínio principal *
          </label>
          <input
            id="domain"
            type="text"
            required
            className="input"
            value={form.domain}
            onChange={(e) =>
              setForm((f) => ({ ...f, domain: e.target.value }))
            }
            placeholder="Ex.: agendamento.prefeitura.sp.gov.br ou localhost"
          />
        </div>
        <div className="input-wrapper">
          <label htmlFor="default_locale" className="input-label">
            Idioma padrão
          </label>
          <select
            id="default_locale"
            className="input"
            value={form.default_locale}
            onChange={(e) =>
              setForm((f) => ({ ...f, default_locale: e.target.value }))
            }
          >
            <option value="pt-BR">pt-BR</option>
            <option value="en-US">en-US</option>
          </select>
        </div>
        <hr className="border-gray-200" />
        <p className="text-sm font-medium text-gray-700">Admin inicial</p>
        <div className="input-wrapper">
          <label htmlFor="admin_email" className="input-label">
            E-mail do admin *
          </label>
          <input
            id="admin_email"
            type="email"
            required
            className="input"
            value={form.admin_email}
            onChange={(e) =>
              setForm((f) => ({ ...f, admin_email: e.target.value }))
            }
            placeholder="admin@prefeitura.exemplo.gov.br"
          />
        </div>
        <div className="input-wrapper">
          <label htmlFor="admin_name" className="input-label">
            Nome do admin
          </label>
          <input
            id="admin_name"
            type="text"
            className="input"
            value={form.admin_name}
            onChange={(e) =>
              setForm((f) => ({ ...f, admin_name: e.target.value }))
            }
            placeholder="Nome completo"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary inline-flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : null}
            Cadastrar e enviar convite
          </button>
          <Link href={`/${locale}/platform`} className="btn btn-secondary">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
