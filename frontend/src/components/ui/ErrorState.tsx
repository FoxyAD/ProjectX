/**
 * Error State Component
 * 
 * User-friendly error displays for various scenarios
 * 404, 500, network errors, no results, etc.
 * Follows YouTube-inspired clean design
 */

'use client';

import Link from 'next/link';
import { AlertCircle, Search, WifiOff, ServerCrash, Home } from 'lucide-react';

interface ErrorStateProps {
  variant: '404' | '500' | 'network' | 'no-results' | 'generic';
  title?: string;
  message?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function ErrorState({
  variant,
  title,
  message,
  actionLabel,
  actionHref,
  onAction,
}: ErrorStateProps) {
  // Default configurations for each variant
  const configs = {
    '404': {
      icon: Search,
      defaultTitle: 'Page Not Found',
      defaultMessage: "Sorry, we couldn't find the page you're looking for. It might have been removed or the URL might be incorrect.",
      defaultAction: 'Go to Homepage',
      defaultHref: '/',
    },
    '500': {
      icon: ServerCrash,
      defaultTitle: 'Something Went Wrong',
      defaultMessage: "We're experiencing technical difficulties. Our team has been notified and is working on a fix. Please try again later.",
      defaultAction: 'Refresh Page',
      defaultHref: undefined,
    },
    'network': {
      icon: WifiOff,
      defaultTitle: 'No Internet Connection',
      defaultMessage: 'Please check your internet connection and try again.',
      defaultAction: 'Retry',
      defaultHref: undefined,
    },
    'no-results': {
      icon: Search,
      defaultTitle: 'No Results Found',
      defaultMessage: 'Try adjusting your filters or search terms to find what you\'re looking for.',
      defaultAction: 'Clear Filters',
      defaultHref: undefined,
    },
    'generic': {
      icon: AlertCircle,
      defaultTitle: 'Error',
      defaultMessage: 'An unexpected error occurred. Please try again.',
      defaultAction: 'Retry',
      defaultHref: undefined,
    },
  };

  const config = configs[variant];
  const Icon = config.icon;

  const finalTitle = title || config.defaultTitle;
  const finalMessage = message || config.defaultMessage;
  const finalActionLabel = actionLabel || config.defaultAction;
  const finalActionHref = actionHref || config.defaultHref;

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else if (variant === '500' && !finalActionHref) {
      window.location.reload();
    } else if (variant === 'network' && !finalActionHref) {
      window.location.reload();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] px-4 py-12 text-center">
      {/* Icon */}
      <div className="mb-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--yt-bg-secondary)]">
          <Icon className="w-10 h-10 text-[var(--yt-text-secondary)]" />
        </div>
      </div>

      {/* Title */}
      <h2 className="text-2xl font-semibold text-[var(--yt-text-primary)] mb-3">
        {finalTitle}
      </h2>

      {/* Message */}
      <p className="text-base text-[var(--yt-text-secondary)] max-w-md mb-8 leading-relaxed">
        {finalMessage}
      </p>

      {/* Action Button */}
      {finalActionHref ? (
        <Link
          href={finalActionHref}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[var(--yt-accent)] hover:bg-[var(--yt-accent-hover)] rounded-lg transition-colors duration-100"
        >
          <Home className="w-4 h-4" />
          {finalActionLabel}
        </Link>
      ) : (
        <button
          onClick={handleAction}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[var(--yt-accent)] hover:bg-[var(--yt-accent-hover)] rounded-lg transition-colors duration-100"
        >
          {finalActionLabel}
        </button>
      )}
    </div>
  );
}

// Specialized error components for common use cases

export function NotFoundError() {
  return <ErrorState variant="404" />;
}

export function ServerError() {
  return <ErrorState variant="500" />;
}

export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return <ErrorState variant="network" onAction={onRetry} />;
}

export function NoResultsError({ 
  message, 
  onClearFilters 
}: { 
  message?: string;
  onClearFilters?: () => void;
}) {
  return (
    <ErrorState
      variant="no-results"
      message={message}
      actionLabel="Clear Filters"
      onAction={onClearFilters}
    />
  );
}

// Inline error for forms and small areas
export function InlineError({ 
  message,
  className = '',
}: { 
  message: string;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg ${className}`}>
      <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-red-500">{message}</p>
    </div>
  );
}
