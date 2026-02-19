import { Loader2 } from 'lucide-react';

export default function AdminLoading() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 text-gov-blue-600 animate-spin" aria-hidden />
    </div>
  );
}
