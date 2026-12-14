import { useEffect } from 'react';

/** toast: { id, message, action?: { label, onClick } }. The action also dismisses the toast. */
export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(onDismiss, 6000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  return (
    <div className="toast-region" aria-live="assertive" aria-atomic="true">
      {toast && (
        <div className="toast" role="alert" key={toast.id}>
          <span className="toast-message">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="btn btn-small toast-action"
              onClick={() => {
                toast.action.onClick();
                onDismiss();
              }}
            >
              {toast.action.label}
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-small" onClick={onDismiss} aria-label="Fermer">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
