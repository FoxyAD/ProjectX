/**
 * Quick Actions Component
 * Admin Dashboard quick action buttons
 */

import { Plus, Upload, FolderPlus, Tag } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function QuickActions() {
  const router = useRouter();

  const actions = [
    {
      title: 'Upload Video',
      description: 'Upload new video',
      icon: Upload,
      color: 'text-[var(--accent-primary)]',
      bg: 'bg-[rgba(34,211,238,0.1)]',
      onClick: () => router.push('/upload'),
    },
    {
      title: 'Add Category',
      description: 'Create new category',
      icon: FolderPlus,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
      onClick: () => router.push('/admin/categories'),
    },
    {
      title: 'Add Tag',
      description: 'Create new tag',
      icon: Tag,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      onClick: () => router.push('/admin/tags'),
    },
    {
      title: 'Create User',
      description: 'Add new user',
      icon: Plus,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      onClick: () => router.push('/admin/users'),
    },
  ];

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.title}
              onClick={action.onClick}
              className="flex items-start gap-3 p-4 bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors text-left border border-transparent hover:border-[var(--accent-primary)]"
            >
              <div className={`${action.bg} w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-5 h-5 ${action.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold mb-1">{action.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {action.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
