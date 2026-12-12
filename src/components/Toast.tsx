import { useEffect } from 'react';

interface ToastProps {
  message: string;
  tone: 'default' | 'error';
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  closeLabel: string;
  durationMs?: number;
}

export function Toast({ message, tone, actionLabel, onAction, onDismiss, closeLabel, durationMs = 6000 }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [onDismiss, durationMs]);

  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      <div className={`toast toast--${tone}`}>
        <span className="toast__text">{message}</span>
        {actionLabel !== undefined && onAction !== undefined && (
          <button type="button" className="toast__action" onClick={onAction}>
            {actionLabel}
          </button>
        )}
        <button type="button" className="toast__close" onClick={onDismiss} aria-label={closeLabel}>
          ×
        </button>
      </div>
    </div>
  );
}
