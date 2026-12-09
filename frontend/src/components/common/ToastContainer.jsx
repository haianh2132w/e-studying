import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ToastContainer() {
  const { toast } = useApp();
  if (!toast) return null;

  const bg =
    toast.type === 'error'
      ? 'var(--toast-error)'
      : toast.type === 'info'
      ? 'var(--toast-info)'
      : 'var(--toast-success)';

  return (
    <div
      className="toast-banner"
      style={{ background: bg }}
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
    >
      {toast.type === 'error' ? (
        <AlertCircle size={18} aria-hidden="true" />
      ) : toast.type === 'info' ? (
        <Info size={18} aria-hidden="true" />
      ) : (
        <CheckCircle2 size={18} aria-hidden="true" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}
