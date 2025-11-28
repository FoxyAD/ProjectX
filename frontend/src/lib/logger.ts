/**
 * Frontend Logger Service
 * 
 * Centralized logging for frontend application
 * - Development: Logs to console
 * - Production: Logs to monitoring service (can be extended)
 * 
 * Usage:
 * import { logger } from '@/lib/logger';
 * logger.info('User logged in', { userId: '123' });
 * logger.error('API call failed', error);
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: any;
}

class Logger {
  private isDevelopment: boolean;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  /**
   * Debug level logging - only in development
   */
  debug(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.debug(`[DEBUG] ${message}`, context || '');
    }
  }

  /**
   * Info level logging
   */
  info(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.info(`[INFO] ${message}`, context || '');
    }
    // In production, could send to monitoring service
    this.sendToMonitoring('info', message, context);
  }

  /**
   * Warning level logging
   */
  warn(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.warn(`[WARN] ${message}`, context || '');
    }
    // In production, send to monitoring
    this.sendToMonitoring('warn', message, context);
  }

  /**
   * Error level logging - always logged
   */
  error(message: string, error?: Error | unknown, context?: LogContext): void {
    const errorDetails = error instanceof Error 
      ? { message: error.message, stack: error.stack }
      : error;

    if (this.isDevelopment) {
      console.error(`[ERROR] ${message}`, errorDetails, context || '');
    }
    
    // In production, send to monitoring service
    this.sendToMonitoring('error', message, { ...context, error: errorDetails });
  }

  /**
   * Send logs to monitoring service (Sentry)
   */
  private sendToMonitoring(level: LogLevel, message: string, context?: LogContext): void {
    if (!this.isDevelopment && level !== 'debug') {
      // Send errors to Sentry if available
      if (typeof window !== 'undefined' && (window as any).Sentry) {
        const Sentry = (window as any).Sentry;
        
        if (level === 'error') {
          Sentry.captureException(new Error(message), {
            level: 'error',
            extra: context,
          });
        } else if (level === 'warn') {
          Sentry.captureMessage(message, {
            level: 'warning',
            extra: context,
          });
        } else {
          Sentry.captureMessage(message, {
            level: level,
            extra: context,
          });
        }
      }
    }
  }

  /**
   * Create a scoped logger with context
   */
  createScoped(scope: string): ScopedLogger {
    return new ScopedLogger(this, scope);
  }
}

/**
 * Scoped logger for specific components/modules
 */
class ScopedLogger {
  constructor(
    private logger: Logger,
    private scope: string
  ) {}

  debug(message: string, context?: LogContext): void {
    this.logger.debug(`[${this.scope}] ${message}`, context);
  }

  info(message: string, context?: LogContext): void {
    this.logger.info(`[${this.scope}] ${message}`, context);
  }

  warn(message: string, context?: LogContext): void {
    this.logger.warn(`[${this.scope}] ${message}`, context);
  }

  error(message: string, error?: Error | unknown, context?: LogContext): void {
    this.logger.error(`[${this.scope}] ${message}`, error, context);
  }
}

// Export singleton instance
export const logger = new Logger();

// Export for creating scoped loggers
export { ScopedLogger };
