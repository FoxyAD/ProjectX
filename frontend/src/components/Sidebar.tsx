/**
 * Sidebar Component
 * 
 * Main navigation sidebar with YouTube-inspired design per design specs.
 * Conforms to CODING_STANDARDS.md component structure.
 * 
 * Features:
 * - Main navigation links (Home, Trending, History, etc.)
 * - Dynamic category list from API
 * - Authentication-aware links
 * - Role-based menu items (Creator, Admin, Moderator)
 * - Active state highlighting
 * - Responsive layout (240px width)
 * 
 * @example
 * ```tsx
 * <Sidebar />
 * ```
 */
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, TrendingUp, Sparkles, Star, 
  Clock, Heart, User, Video,
  ChevronDown, ChevronRight
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { SidebarSection } from './sidebar/SidebarSection';
import { SidebarCreator } from './sidebar/SidebarCreator';
import { SidebarModerator } from './sidebar/SidebarModerator';
import { SidebarAdmin } from './sidebar/SidebarAdmin';
import { Footer } from './Footer';

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Load saved state (desktop only)
  useEffect(() => {
    const saved = localStorage.getItem('sidebar-expanded');
    if (saved !== null && window.innerWidth >= 1024) {
      try {
        setIsExpanded(JSON.parse(saved));
      } catch {
        // Invalid JSON, use default value
        localStorage.removeItem('sidebar-expanded');
      }
    }
  }, []);

  // Listen for menu toggle from Header (mobile)
  useEffect(() => {
    const handleMenuToggle = () => {
      setIsMobileOpen(prev => !prev);
    };

    window.addEventListener('toggleMobileMenu', handleMenuToggle);
    return () => window.removeEventListener('toggleMobileMenu', handleMenuToggle);
  }, []);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Fetch categories with React Query (cached, deduplicated)
  const { data: categories = [] } = useQuery({
    queryKey: ['sidebar-categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories/active');
      return data.slice(0, 10); // Top 10 categories
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on tab focus
    refetchOnMount: false, // Don't refetch on component mount if cached
  });

  // Save state
  const toggleSidebar = () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    localStorage.setItem('sidebar-expanded', JSON.stringify(newState));
    // Dispatch custom event for MainLayout sync
    window.dispatchEvent(new Event('sidebarToggle'));
  };

  // Navigation items for ALL users
  const navItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: TrendingUp, label: 'Trending', href: '/trending' },
    { icon: Sparkles, label: 'New', href: '/new' },
    { icon: Star, label: 'Top Rated', href: '/top' },
  ];

  // Categories mapped for SidebarSection
  const categoryItems = categories.map((cat: any) => ({
    label: cat.name,
    href: `/category/${cat.slug}`,
    icon: Home,
  }));

  const library = [
    { icon: Clock, label: 'History', href: '/history' },
    { icon: Heart, label: 'Favorites', href: '/favorites' },
  ];

  const account = [
    { icon: User, label: 'Profile', href: '/profile' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed left-0 h-[calc(100vh-4rem)] bg-[var(--bg-primary)] border-r border-[var(--bg-hover)] z-40 transition-all duration-250
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
        style={{ 
          top: 'var(--header-height)',
          width: isExpanded ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed)' 
        }}
      >
      <div className="h-full overflow-y-auto overflow-x-hidden flex flex-col">
        {/* Main Navigation */}
        <nav className="py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-6 py-3 transition-colors ${
                  isActive
                    ? 'bg-[var(--bg-hover)] text-[var(--accent-primary)] border-l-4 border-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
                title={!isExpanded ? item.label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {isExpanded && <span className="text-sm font-medium">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {isExpanded && (
          <>
            {/* Categories - Dynamic from API */}
            <SidebarSection title="Categories" items={categoryItems} defaultOpen={false} />

            {/* Library - Only for authenticated users */}
            {user && <SidebarSection title="Library" items={library} />}

            {/* Become a Creator - Only for regular users */}
            {user && user.role !== 'CREATOR' && user.role !== 'ADMIN' && (
              <div className="px-3 py-2">
                <Link
                  href="/creators/register"
                  className="flex items-center gap-3 px-3 py-3 rounded-lg bg-gradient-to-r from-[var(--accent-primary)]/20 to-transparent border border-[var(--accent-primary)]/30 hover:border-[var(--accent-primary)] transition-all group"
                >
                  <Video className="w-5 h-5 text-[var(--accent-primary)] flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-[var(--accent-primary)]">Become a Creator</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">Upload and earn</div>
                  </div>
                </Link>
              </div>
            )}

            {/* User Account - Only for authenticated users */}
            {user && <SidebarSection title="" items={account} />}

            {/* Role-Based Navigation */}
            {user?.role === 'CREATOR' && <SidebarCreator />}
            {user?.role === 'MODERATOR' && <SidebarModerator />}
            {user?.role === 'ADMIN' && <SidebarAdmin />}
          </>
        )}

        {/* Footer - doar când sidebar e expanded */}
        {isExpanded && <Footer />}
      </div>

      {/* Toggle Button - hidden on mobile */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-6 w-6 h-6 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-full items-center justify-center hover:bg-[var(--bg-hover)] transition-colors hidden lg:flex"
        title={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
      >
        <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
    </aside>
    </>
  );
}
