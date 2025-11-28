import { Video, Upload, BarChart3, MessageSquare, LayoutDashboard } from 'lucide-react';
import { SidebarSection } from './SidebarSection';

const creatorItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/creator' },
  { icon: Video, label: 'My Videos', href: '/creator/my-videos' },
  { icon: Upload, label: 'Upload Video', href: '/creator/upload' },
  { icon: BarChart3, label: 'Analytics', href: '/creator/analytics' },
  { icon: MessageSquare, label: 'My Comments', href: '/creator/comments' },
];

export function SidebarCreator() {
  return <SidebarSection title="Creator Tools" items={creatorItems} color="accent" />;
}
