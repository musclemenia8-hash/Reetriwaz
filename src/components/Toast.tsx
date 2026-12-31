import { CheckCircle2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  return (
    <div
      className="fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom))] right-4 sm:right-6 z-50 max-w-sm"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#5B1E25] text-[#FAF4EB] shadow-xl border border-[#8E4A4D]/60">
        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#E5B8B8]" />
        <span className="text-sm font-medium">{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="ml-1 text-[#FAF4EB]/70 hover:text-[#FAF4EB] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
