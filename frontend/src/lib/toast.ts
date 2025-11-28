/**
 * Toast Utility
 * 
 * User-friendly toast notifications using react-hot-toast
 * Styled to match YouTube-inspired design system
 * Uses CSS variables for theming consistency
 */

import toast from 'react-hot-toast';

// Toast styling options matching design system
const baseStyle = {
  borderRadius: '8px',
  fontSize: '14px',
  fontWeight: '500',
  padding: '12px 16px',
  maxWidth: '500px',
};

export const showToast = {
  success: (message: string) => {
    toast.success(message, {
      style: {
        ...baseStyle,
        background: '#10B981', // var(--success)
        color: '#FFFFFF',
      },
      iconTheme: {
        primary: '#FFFFFF',
        secondary: '#10B981',
      },
      duration: 3000,
    });
  },
  
  error: (message: string) => {
    toast.error(message, {
      style: {
        ...baseStyle,
        background: '#EF4444', // var(--error)
        color: '#FFFFFF',
      },
      iconTheme: {
        primary: '#FFFFFF',
        secondary: '#EF4444',
      },
      duration: 4000,
    });
  },
  
  info: (message: string) => {
    toast(message, {
      icon: 'ℹ️',
      style: {
        ...baseStyle,
        background: '#22D3EE', // var(--yt-accent)
        color: '#FFFFFF',
      },
      duration: 3000,
    });
  },
  
  loading: (message: string) => {
    return toast.loading(message, {
      style: {
        ...baseStyle,
        background: '#141414', // var(--yt-bg-secondary)
        color: '#FFFFFF',
      },
    });
  },
  
  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string;
      error: string;
    }
  ) => {
    return toast.promise(
      promise,
      {
        loading: messages.loading,
        success: messages.success,
        error: messages.error,
      },
      {
        style: baseStyle,
      }
    );
  },
  
  dismiss: (toastId?: string) => {
    toast.dismiss(toastId);
  },
  
  custom: (message: string, options?: any) => {
    toast(message, {
      style: {
        ...baseStyle,
        ...options?.style,
      },
      ...options,
    });
  },
};
