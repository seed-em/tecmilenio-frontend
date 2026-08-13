import React from 'react';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Ocurrió un problema',
  message = 'No pudimos cargar la información. Intenta de nuevo.',
  onRetry,
  className = '',
}: ErrorStateProps) {
  return (
    <div className={`w-full flex items-center justify-between gap-3 bg-red-50 text-red-800 border border-red-200 rounded px-4 py-3 ${className}`} role="alert">
      <div className="flex-1 min-w-0">
        <p className="font-semibold truncate">{title}</p>
        <p className="text-sm opacity-80 truncate">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 inline-flex items-center px-3 py-1.5 rounded text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}

export default ErrorState;
