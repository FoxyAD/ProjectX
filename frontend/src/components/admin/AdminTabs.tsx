import { BarChart3, Video, FolderTree, Tag, MessageSquare, Users, Download, Activity } from 'lucide-react';

interface Tab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tabs: Tab[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'videos', label: 'Videos', icon: Video },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'tags', label: 'Tags', icon: Tag },
  { id: 'comments', label: 'Comments', icon: MessageSquare },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'grabber', label: 'Grabber', icon: Download },
  { id: 'system', label: 'System', icon: Activity },
];

interface Props {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export function AdminTabs({ activeTab, onTabChange }: Props) {
  return (
    <div className="border-b border-[var(--bg-hover)] mb-6">
      <div className="flex gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--bg-hover)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
