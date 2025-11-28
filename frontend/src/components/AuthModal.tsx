/**
 * AuthModal Component
 * 
 * Modal dialog for user authentication (login/register) per CODING_STANDARDS.md.
 * Uses global Zustand store for state management.
 * 
 * Features:
 * - Tab switching (Login ⟷ Register)
 * - Close button with ESC key support
 * - Background click to close
 * - Form validation via child components
 * - Auto-close on successful auth
 * - Accessible dialog markup
 * 
 * @example
 * ```tsx
 * // Controlled by global store
 * const { openLogin, openRegister } = useAuthStore();
 * 
 * // Trigger modal
 * <button onClick={openLogin}>Sign In</button>
 * 
 * // Modal renders conditionally
 * <AuthModal />
 * ```
 */
'use client';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup' | 'forgot-password';
}

export function AuthModal({ isOpen, onClose, initialMode = 'signin' }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot-password'>(initialMode);
  const [isExiting, setIsExiting] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  // Remember state
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose();
      setIsExiting(false);
    }, 150);
  };

  if (!isOpen && !isExiting) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      style={{
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(4px)',
        animation: isExiting ? 'fadeOut 150ms ease-in' : 'fadeIn 200ms ease-out',
      }}
    >
      <div
        className="relative w-[440px] max-w-[calc(100vw-32px)] bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-2xl p-10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{
          animation: isExiting
            ? 'scaleOut 150ms ease-in'
            : 'scaleIn 200ms ease-out',
        }}
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-transparent hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Close authentication modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content */}
        {mode === 'signin' ? (
          <SignInForm 
            onToggle={() => setMode('signup')} 
            onForgotPassword={() => setMode('forgot-password')}
          />
        ) : mode === 'signup' ? (
          <SignUpForm onToggle={() => setMode('signin')} />
        ) : (
          <ForgotPasswordForm onBack={() => setMode('signin')} />
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }
        @keyframes scaleIn {
          from {
            transform: scale(0.95);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes scaleOut {
          from {
            transform: scale(1);
            opacity: 1;
          }
          to {
            transform: scale(0.95);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
