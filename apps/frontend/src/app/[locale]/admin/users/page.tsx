'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Users, Plus, Loader2 } from 'lucide-react';

interface UserItem {
  user_id: string;
  full_name: string | null;
  email: string | null;
  role?: string;
  status?: string;
  created_at?: string;
}

export default function AdminUsersPage() {
  const params = useParams();
  const locale = (params?.locale as string) ?? 'pt-BR';
  const [items, setItems] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/users?pageSize=50')
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 403 ? 'Acesso negado' : 'Falha ao carregar');
        return res.json();
      })
      .then((data) => setItems(data.items ?? data ?? []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 text-gov-blue-600 animate-spin" aria-hidden />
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

  const list = Array.isArray(items) ? items : [];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="h-5 w-5 text-gov-blue-600" aria-hidden />
          Usuários
        </h1>
        <span className="text-sm text-gray-500">
          Adicionar novo usuário (em breve)
        </span>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        {list.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" aria-hidden />
            <p className="text-sm">Nenhum usuário cadastrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 font-semibold text-gray-900">Nome</th>
                  <th className="px-4 py-3 font-semibold text-gray-900">E-mail</th>
                  <th className="px-4 py-3 font-semibold text-gray-900">Perfil</th>
                </tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.user_id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{u.full_name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{u.role ?? '—'}</td>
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
