import { Shield, MessageSquare, Video, Users } from 'lucide-react';
import { SidebarSection } from './SidebarSection';

const moderatorItems = [
  { icon: Shield, label: 'Moderation Queue', href: '/moderator/queue' },
  { icon: MessageSquare, label: 'Comment Review', href: '/moderator/comments' },
  { icon: Video, label: 'Video Review', href: '/moderator/videos' },
  { icon: Users, label: 'User Reports', href: '/moderator/reports' },
];

export function SidebarModerator() {
  return <SidebarSection title="Moderator Tools" items={moderatorItems} color="accent" />;
}
