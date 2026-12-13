import type { ToastItem } from '@/hooks/useToasts';

interface ToastsProps {
  toasts: ToastItem[];
}

export default function Toasts({ toasts }: ToastsProps) {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
