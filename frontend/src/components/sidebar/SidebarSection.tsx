import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface MenuItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
}

interface Props {
  title: string;
  items: MenuItem[];
  defaultOpen?: boolean;
  color?: 'default' | 'accent';
}

export function SidebarSection({ title, items, defaultOpen = true, color = 'default' }: Props) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const titleClass = color === 'accent' 
    ? 'text-[var(--accent-primary)] hover:text-[var(--accent-hover)]'
    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]';

  return (
    <div className="px-4 py-2 mt-4 border-t border-[var(--bg-hover)]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-2 py-2 text-xs font-semibold uppercase tracking-wide ${titleClass}`}
      >
        <span>{title}</span>
        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>
      {isOpen && (
        <div className="mt-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2 text-sm rounded-md transition-colors ${
                  isActive
                    ? 'bg-[var(--bg-hover)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
