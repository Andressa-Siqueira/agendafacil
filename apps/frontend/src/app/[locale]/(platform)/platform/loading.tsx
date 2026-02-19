import { Loader2 } from 'lucide-react';

/**
 * Exibido enquanto o layout (auth + role check) resolve.
 * Evita tela em branco quando o servidor faz redirect ou carrega o painel.
 */
export default function PlatformLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-gov-blue-500 animate-spin" aria-hidden />
      </div>
    </div>
  );
}
