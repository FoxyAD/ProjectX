import { BarChart3, Video, Users, FolderTree, Tag, MessageSquare, Download, Activity, Settings, Bot, Copy, UserCheck, Clapperboard } from 'lucide-react';
import { SidebarSection } from './SidebarSection';

const adminItems = [
  { icon: BarChart3, label: 'Dashboard', href: '/admin' },
  { icon: Video, label: 'Videos', href: '/admin/videos' },
  { icon: Users, label: 'Users', href: '/admin/users' },
  { icon: Clapperboard, label: 'Creators', href: '/admin/creators' },
  { icon: UserCheck, label: 'Creator Applications', href: '/admin/creator-applications' },
  { icon: FolderTree, label: 'Categories', href: '/admin/categories' },
  { icon: Tag, label: 'Tags', href: '/admin/tags' },
  { icon: MessageSquare, label: 'Comments', href: '/admin/comments' },
  { icon: Copy, label: 'Duplicates', href: '/admin/duplicates' },
  { icon: Download, label: 'Grabber', href: '/admin/grabber' },
  { icon: Bot, label: 'Auto-Crawler', href: '/admin/crawler' },
  { icon: Activity, label: 'System', href: '/admin/system' },
  { icon: Settings, label: 'Settings', href: '/admin/settings' },
];

export function SidebarAdmin() {
  return <SidebarSection title="Admin Panel" items={adminItems} color="accent" />;
}
