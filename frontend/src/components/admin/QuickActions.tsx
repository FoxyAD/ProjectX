/**
 * Quick Actions Component
 * Admin Dashboard quick action buttons
 */

import { Plus, Upload, FolderPlus, Tag, Flag, FileWarning, Users, Video } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function QuickActions() {
  const router = useRouter();

  const actions = [
    {
      title: 'Manage Videos',
      description: 'View all videos',
      icon: Video,
      color: 'text-[var(--accent-primary)]',
      bg: 'bg-[rgba(34,211,238,0.1)]',
      href: '/admin/videos',
    },
    {
      title: 'Manage Users',
      description: 'View all users',
      icon: Users,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      href: '/admin/users',
    },
    {
      title: 'Categories',
      description: 'Manage categories',
      icon: FolderPlus,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      href: '/admin/categories',
    },
    {
      title: 'Tags',
      description: 'Manage tags',
      icon: Tag,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      href: '/admin/tags',
    },
    {
      title: 'Failed Videos',
      description: 'Fix processing errors',
      icon: FileWarning,
      color: 'text-red-500',
      bg: 'bg-red-500/10',
      href: '/admin/videos?status=failed',
    },
    {
      title: 'Creator Apps',
      description: 'Review applications',
      icon: Flag,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      href: '/admin/creator-applications',
    },
  ];

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              href={action.href}
              className="flex flex-col items-center gap-2 p-4 bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-center border border-transparent hover:border-[var(--accent-primary)]"
            >
              <div className={`${action.bg} w-10 h-10 rounded-lg flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${action.color}`} />
              </div>
              <div>
                <h3 className="text-xs font-semibold">{action.title}</h3>
                <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
