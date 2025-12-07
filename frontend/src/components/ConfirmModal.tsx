'use client';
import { useState, useCallback, createContext, useContext, ReactNode } from 'react';
import { AlertTriangle, Trash2, X, AlertCircle, CheckCircle } from 'lucide-react';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  icon?: ReactNode;
}

interface ConfirmContextType {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: ConfirmOptions & { placeholder?: string }) => Promise<string | null>;
}

const ConfirmContext = createContext<ConfirmContextType | null>(null);

/**
 * Hook to use confirm/prompt dialogs
 * Replaces native window.confirm() and window.prompt()
 *
 * @example
 * const { confirm, prompt } = useConfirm();
 *
 * // Confirm dialog
 * const confirmed = await confirm({
 *   title: 'Delete Video',
 *   message: 'Are you sure you want to delete this video?',
 *   variant: 'danger',
 * });
 *
 * // Prompt dialog
 * const reason = await prompt({
 *   title: 'Block Video',
 *   message: 'Please provide a reason for blocking:',
 *   placeholder: 'Enter reason...',
 * });
 */
export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context;
}

interface ModalState {
  isOpen: boolean;
  options: ConfirmOptions | null;
  isPrompt: boolean;
  placeholder?: string;
  resolve: ((value: boolean | string | null) => void) | null;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    options: null,
    isPrompt: false,
    resolve: null,
  });
  const [inputValue, setInputValue] = useState('');

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setModal({
        isOpen: true,
        options,
        isPrompt: false,
        resolve: resolve as (value: boolean | string | null) => void,
      });
    });
  }, []);

  const prompt = useCallback(
    (options: ConfirmOptions & { placeholder?: string }): Promise<string | null> => {
      return new Promise((resolve) => {
        setInputValue('');
        setModal({
          isOpen: true,
          options,
          isPrompt: true,
          placeholder: options.placeholder,
          resolve: resolve as (value: boolean | string | null) => void,
        });
      });
    },
    []
  );

  const handleConfirm = () => {
    if (modal.resolve) {
      if (modal.isPrompt) {
        modal.resolve(inputValue || null);
      } else {
        modal.resolve(true);
      }
    }
    setModal({ isOpen: false, options: null, isPrompt: false, resolve: null });
    setInputValue('');
  };

  const handleCancel = () => {
    if (modal.resolve) {
      modal.resolve(modal.isPrompt ? null : false);
    }
    setModal({ isOpen: false, options: null, isPrompt: false, resolve: null });
    setInputValue('');
  };

  const getVariantStyles = (variant: string = 'info') => {
    switch (variant) {
      case 'danger':
        return {
          icon: <Trash2 className="w-6 h-6" />,
          iconBg: 'bg-red-500/10',
          iconColor: 'text-red-500',
          buttonBg: 'bg-red-500 hover:bg-red-600',
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-6 h-6" />,
          iconBg: 'bg-yellow-500/10',
          iconColor: 'text-yellow-500',
          buttonBg: 'bg-yellow-500 hover:bg-yellow-600',
        };
      default:
        return {
          icon: <AlertCircle className="w-6 h-6" />,
          iconBg: 'bg-blue-500/10',
          iconColor: 'text-blue-500',
          buttonBg: 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)]',
        };
    }
  };

  return (
    <ConfirmContext.Provider value={{ confirm, prompt }}>
      {children}

      {/* Modal Overlay */}
      {modal.isOpen && modal.options && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleCancel}
          />

          {/* Modal Content */}
          <div className="relative bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={handleCancel}
              className="absolute top-4 right-4 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6">
              {/* Icon */}
              {(() => {
                const styles = getVariantStyles(modal.options.variant);
                return (
                  <div
                    className={`w-12 h-12 mx-auto mb-4 rounded-full ${styles.iconBg} flex items-center justify-center ${styles.iconColor}`}
                  >
                    {modal.options.icon || styles.icon}
                  </div>
                );
              })()}

              {/* Title */}
              <h3 className="text-lg font-semibold text-center text-[var(--text-primary)] mb-2">
                {modal.options.title}
              </h3>

              {/* Message */}
              <p className="text-sm text-center text-[var(--text-secondary)] mb-6">
                {modal.options.message}
              </p>

              {/* Input for prompt */}
              {modal.isPrompt && (
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={modal.placeholder || 'Enter text...'}
                  className="w-full mb-6 px-4 py-3 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleConfirm();
                    if (e.key === 'Escape') handleCancel();
                  }}
                />
              )}

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  className="flex-1 px-4 py-2.5 bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] border border-[var(--border-primary)] rounded-lg text-sm font-medium text-[var(--text-primary)] transition-colors"
                >
                  {modal.options.cancelText || 'Cancel'}
                </button>
                <button
                  onClick={handleConfirm}
                  className={`flex-1 px-4 py-2.5 ${getVariantStyles(modal.options.variant).buttonBg} text-white rounded-lg text-sm font-medium transition-colors`}
                >
                  {modal.options.confirmText || 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

/**
 * Standalone Confirm Modal component for use outside of context
 */
interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'info',
  isLoading = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          icon: <Trash2 className="w-6 h-6" />,
          iconBg: 'bg-red-500/10',
          iconColor: 'text-red-500',
          buttonBg: 'bg-red-500 hover:bg-red-600',
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-6 h-6" />,
          iconBg: 'bg-yellow-500/10',
          iconColor: 'text-yellow-500',
          buttonBg: 'bg-yellow-500 hover:bg-yellow-600',
        };
      default:
        return {
          icon: <CheckCircle className="w-6 h-6" />,
          iconBg: 'bg-blue-500/10',
          iconColor: 'text-blue-500',
          buttonBg: 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)]',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl max-w-md w-full shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6">
          <div className={`w-12 h-12 mx-auto mb-4 rounded-full ${styles.iconBg} flex items-center justify-center ${styles.iconColor}`}>
            {styles.icon}
          </div>

          <h3 className="text-lg font-semibold text-center text-[var(--text-primary)] mb-2">
            {title}
          </h3>

          <p className="text-sm text-center text-[var(--text-secondary)] mb-6">
            {message}
          </p>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] border border-[var(--border-primary)] rounded-lg text-sm font-medium text-[var(--text-primary)] transition-colors disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`flex-1 px-4 py-2.5 ${styles.buttonBg} text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50`}
            >
              {isLoading ? 'Loading...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
