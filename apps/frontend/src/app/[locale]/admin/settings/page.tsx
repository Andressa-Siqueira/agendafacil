import { Settings } from 'lucide-react';

export default function AdminSettingsPage() {
  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
        <Settings className="h-5 w-5 text-gov-blue-600" aria-hidden />
        Configurações
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Preferências e configurações do painel.
      </p>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="text-gray-600 text-sm">
          Conteúdo em construção.
        </p>
      </div>
    </div>
  );
}
