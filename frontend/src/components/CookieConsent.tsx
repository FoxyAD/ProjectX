/**
 * Cookie Consent Banner
 * 
 * GDPR-compliant cookie consent component
 * Stores consent in localStorage, shows on first visit only
 * Links to Privacy Policy and Terms of Service
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user has already consented
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      // Show banner after 1 second delay (better UX)
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie-consent', 'declined');
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
    // Optionally: disable analytics cookies here
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 animate-slide-up">
      <div className="bg-[var(--bg-secondary)] border-t border-[var(--border-primary)] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Message */}
            <div className="flex-1">
              <h3 className="text-base font-medium text-[var(--text-primary)] mb-1">
                🍪 We use cookies
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                We use essential cookies to make our site work and analytics cookies to understand how you use our service. 
                By clicking "Accept", you consent to our use of cookies. Read our{' '}
                <Link 
                  href="/privacy" 
                  className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] underline"
                >
                  Privacy Policy
                </Link>
                {' '}and{' '}
                <Link 
                  href="/terms" 
                  className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] underline"
                >
                  Terms of Service
                </Link>
                {' '}for more information.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={handleDecline}
                className="px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors duration-100"
              >
                Decline
              </button>
              <button
                onClick={handleAccept}
                className="px-5 py-2 text-sm font-medium text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded transition-colors duration-100 shadow-sm"
              >
                Accept Cookies
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Add animation to global CSS
// @keyframes slide-up {
//   from { transform: translateY(100%); opacity: 0; }
//   to { transform: translateY(0); opacity: 1; }
// }
// .animate-slide-up { animation: slide-up 0.3s ease-out; }
