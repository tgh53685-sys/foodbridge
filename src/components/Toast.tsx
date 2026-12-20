import React from 'react';
import { IconAlert, IconCheckCircle, IconClose } from './Icons';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="toast-container"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`toast toast--${toast.tone}`}
        >
          {toast.tone === 'error' ? (
            <IconAlert size={18} />
          ) : (
            <IconCheckCircle size={18} />
          )}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            style={{
              background: 'none',
              border: 0,
              color: 'inherit',
              opacity: 0.75,
              cursor: 'pointer',
              padding: 2,
              display: 'flex',
            }}
          >
            <IconClose size={15} />
          </button>
        </div>
      ))}
    </div>
  );
};
