import { Building2 } from 'lucide-react';

export default function AdminUnitsPage() {
  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
        <Building2 className="h-5 w-5 text-gov-blue-600" aria-hidden />
        Cadastro de Unidade
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Gerencie as unidades de atendimento.
      </p>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="text-gray-600 text-sm">
          Conteúdo em construção.
        </p>
      </div>
    </div>
  );
}
