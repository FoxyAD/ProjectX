/**
 * Header Component
 * 
 * Main navigation header with YouTube-inspired design per design specs.
 * Conforms to CODING_STANDARDS.md component structure.
 * 
 * Features:
 * - Logo and branding
 * - Centralized search bar
 * - User authentication state
 * - Upload button (authenticated users)
 * - Notifications dropdown
 * - User profile menu
 * - Responsive layout (fixed 56px height)
 * 
 * @example
 * ```tsx
 * <Header />
 * ```
 */

'use client';
import Link from 'next/link';
import { Upload, Menu, User, Shield, Video, Heart, Clock, Settings, LogOut } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { AuthModal } from './AuthModal';
import { NotificationDropdown } from './NotificationDropdown';
import { SearchBar } from './SearchBar';
import { useAuthStore } from '@/lib/store';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { showLoginModal, openLogin, closeModals, user, isAuthenticated, logout } = useAuthStore();
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };

    if (profileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [profileMenuOpen]);

  return (
    <>
    <header 
      className="fixed top-0 left-0 right-0 bg-[rgba(10,10,10,0.95)] backdrop-blur-[8px] border-b border-[var(--bg-hover)] z-50"
      style={{ height: 'var(--header-height)' }}
    >
      <div className="h-full px-6 flex items-center justify-between gap-6">
        {/* Left: Menu + Logo */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button - triggers Sidebar */}
          <button 
            className="lg:hidden w-10 h-10 flex items-center justify-center hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
            onClick={() => window.dispatchEvent(new Event('toggleMobileMenu'))}
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] flex items-center justify-center">
              <span className="text-lg font-black text-black">V</span>
            </div>
            <span className="font-black text-xl hidden sm:inline">Velled</span>
          </Link>
        </div>

        {/* Center: Search with Autocomplete - hidden on small mobile */}
        <div className="flex-1 max-w-2xl hidden sm:block">
          <SearchBar placeholder="Search videos..." />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Upload button hidden until Creator System v2.0 is implemented */}
          {/* <Link
            href="/creator/upload"
            className="hidden sm:flex items-center gap-2 h-10 px-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--bg-hover)] hover:bg-[var(--bg-hover)] text-sm font-medium transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload</span>
          </Link> */}
          
          {isAuthenticated && <NotificationDropdown />}
          
          {!isAuthenticated ? (
            <button
              onClick={openLogin}
              className="flex items-center gap-2 h-10 px-3 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black font-semibold text-sm transition-colors"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          ) : (
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2 h-10 px-3 rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] flex items-center justify-center">
                  <span className="text-sm font-bold text-black">{user?.email.charAt(0).toUpperCase()}</span>
                </div>
                <span className="hidden sm:inline text-sm font-medium">{user?.email.split('@')[0]}</span>
              </button>

              {/* Dropdown Menu */}
              {profileMenuOpen && (
                <div className="absolute right-0 top-12 w-56 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* User Info */}
                  <div className="px-4 py-3 border-b border-[var(--bg-hover)]">
                    <div className="text-sm font-medium">{user?.email}</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1">
                      {user?.role === 'ADMIN' ? '👑 Administrator' : '👤 User'}
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-2">
                    {user?.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        <Shield className="w-4 h-4 text-[var(--accent-primary)]" />
                        <span className="text-sm font-medium">Admin Dashboard</span>
                      </Link>
                    )}
                    
                    {/* Become a Creator - only for regular users */}
                    {user?.role !== 'CREATOR' && user?.role !== 'ADMIN' && (
                      <Link
                        href="/creators/register"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors bg-gradient-to-r from-[var(--accent-primary)]/10 to-transparent border-l-2 border-[var(--accent-primary)]"
                      >
                        <Video className="w-4 h-4 text-[var(--accent-primary)]" />
                        <span className="text-sm font-semibold text-[var(--accent-primary)]">Become a Creator</span>
                      </Link>
                    )}
                    
                    {/* Creator Dashboard - only for creators */}
                    {user?.role === 'CREATOR' && (
                      <Link
                        href="/creator"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        <Video className="w-4 h-4 text-[var(--accent-primary)]" />
                        <span className="text-sm font-medium">Creator Dashboard</span>
                      </Link>
                    )}
                    
                    <Link
                      href="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span className="text-sm">Your Profile</span>
                    </Link>
                    <Link
                      href="/favorites"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                      <span className="text-sm">Favorites</span>
                    </Link>
                    <Link
                      href="/history"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">Watch History</span>
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span className="text-sm">Settings</span>
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-[var(--bg-hover)] pt-2">
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-hover)] transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="text-sm font-medium">Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>

    {/* Auth Modal - Outside header for proper positioning */}
    <AuthModal
      isOpen={showLoginModal}
      onClose={closeModals}
      initialMode="signin"
    />
    </>
  );
}
