/**
 * Footer Component
 * 
 * Sidebar footer with legal links
 * Only visible when sidebar is expanded
 */

'use client';

import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="mt-auto border-t border-[var(--bg-hover)] bg-[var(--bg-primary)] px-4 py-4">
      {/* Legal Links */}
      <div className="space-y-2 mb-3">
        <Link 
          href="/privacy" 
          className="block text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-100"
        >
          Privacy Policy
        </Link>
        <Link 
          href="/terms" 
          className="block text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-100"
        >
          Terms of Service
        </Link>
        <a 
          href="mailto:legal@velled.com" 
          className="block text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-100"
        >
          Contact
        </a>
      </div>

      {/* Copyright */}
      <div className="text-xs text-[var(--text-muted)] pt-3 border-t border-[var(--bg-hover)]">
        &copy; {currentYear} Velled.com. All rights reserved.
      </div>
    </div>
  );
}
