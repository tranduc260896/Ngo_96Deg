import { CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function ToastNotification() {
  const { toast } = useCart();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 animate-fade-up px-4 w-full max-w-md pointer-events-none"
    >
      <div className="flex items-center gap-3 rounded-2xl bg-[#5A1019] text-[#FDF9EE] px-4 py-3 shadow-xl border border-[#E5B53A]/40">
        <CheckCircle2 className="w-5 h-5 text-[#E5B53A] shrink-0" aria-hidden="true" />
        <p className="text-sm font-medium leading-snug">{toast.text}</p>
      </div>
    </div>
  );
}
