import React, { useEffect } from 'react';
import { IconClose, IconRefresh } from './Icons';

interface ResetModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ResetModal: React.FC<ResetModalProps> = ({
  open,
  onClose,
  onConfirm,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2 id="reset-modal-title">Reset demo data?</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close reset dialog"
          >
            <IconClose size={18} />
          </button>
        </div>

        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
          This restores the original 8 sample food listings with fresh pickup deadlines,
          resets the simulated alert log and counters, and clears any listings or claims
          you added during this demo run.
        </p>

        <div className="modal-footer">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Keep current data
          </button>
          <button
            type="button"
            id="confirm-reset-btn"
            className="btn btn--orange"
            onClick={onConfirm}
          >
            <IconRefresh size={16} />
            Reset demo data
          </button>
        </div>
      </div>
    </div>
  );
};
