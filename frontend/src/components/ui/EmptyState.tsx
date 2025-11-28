/**
 * EmptyState Component
 * 
 * Displays when no content/results found
 * Provides helpful message and optional action
 */

import { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-yt-bg-secondary flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-yt-text-secondary" />
      </div>
      
      <h3 className="text-lg font-medium text-yt-text-primary mb-2">
        {title}
      </h3>
      
      <p className="text-sm text-yt-text-secondary max-w-md mb-6">
        {description}
      </p>
      
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="px-4 py-2 bg-yt-accent text-white rounded-full hover:bg-yt-accent-hover transition-colors text-sm font-medium"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
