import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ToastContainer() {
  const { toast } = useApp();
  if (!toast) return null;

  const bg =
    toast.type === 'error'
      ? '#dc2626'
      : toast.type === 'info'
      ? '#0284c7'
      : '#16a34a';

  return (
    <div className="toast-banner" style={{ background: bg }}>
      {toast.type === 'error' ? (
        <AlertCircle size={18} />
      ) : toast.type === 'info' ? (
        <Info size={18} />
      ) : (
        <CheckCircle2 size={18} />
      )}
      <span>{toast.message}</span>
    </div>
  );
}
