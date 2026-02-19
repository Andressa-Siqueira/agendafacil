import { LayoutDashboard } from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
        <LayoutDashboard className="h-5 w-5 text-gov-blue-600" aria-hidden />
        Dashboard
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Visão geral do painel administrativo.
      </p>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="text-gray-600 text-sm">
          Use o menu ao lado para acessar Usuários, Cadastro de Unidade,
          Acompanhamento e Configurações.
        </p>
      </div>
    </div>
  );
}
