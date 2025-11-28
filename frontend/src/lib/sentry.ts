/**
 * Sentry Error Monitoring
 * 
 * Client-side error tracking for production
 */

export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN || '';

/**
 * Initialize Sentry (call this in root layout)
 */
export const initSentry = () => {
  if (typeof window === 'undefined' || !SENTRY_DSN) return;

  // Load Sentry SDK
  const script = document.createElement('script');
  script.src = 'https://browser.sentry-cdn.com/7.x/bundle.min.js';
  script.crossOrigin = 'anonymous';
  script.onload = () => {
    if ((window as any).Sentry) {
      (window as any).Sentry.init({
        dsn: SENTRY_DSN,
        environment: process.env.NODE_ENV || 'production',
        
        // Performance Monitoring
        tracesSampleRate: 0.1, // 10% of transactions
        
        // Session Replay (optional)
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
        
        // Integrations
        integrations: [
          new (window as any).Sentry.BrowserTracing(),
          new (window as any).Sentry.Replay({
            maskAllText: true,
            blockAllMedia: true,
          }),
        ],
        
        // Filtering
        beforeSend(event: any) {
          // Don't send errors from development
          if (event.environment === 'development') {
            return null;
          }
          return event;
        },
        
        // Ignore certain errors
        ignoreErrors: [
          'ResizeObserver loop limit exceeded',
          'Non-Error promise rejection captured',
        ],
      });
      
      console.log('✅ Sentry initialized');
    }
  };
  
  document.head.appendChild(script);
};

/**
 * Manually capture an exception
 */
export const captureException = (error: Error, context?: Record<string, any>) => {
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    (window as any).Sentry.captureException(error, { extra: context });
  }
};

/**
 * Manually capture a message
 */
export const captureMessage = (message: string, level: 'info' | 'warning' | 'error' = 'info') => {
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    (window as any).Sentry.captureMessage(message, { level });
  }
};

/**
 * Set user context
 */
export const setUser = (user: { id: string; email?: string; username?: string } | null) => {
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    (window as any).Sentry.setUser(user);
  }
};
