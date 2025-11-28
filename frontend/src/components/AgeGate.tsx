'use client';
import { useState, useEffect } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';

export function AgeGate() {
  const [isVisible, setIsVisible] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    // Check if user has already verified age
    const ageVerified = localStorage.getItem('age-verified');
    const verifiedTimestamp = localStorage.getItem('age-verified-timestamp');
    
    if (ageVerified === 'true' && verifiedTimestamp) {
      const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
      const now = Date.now();
      const verified = parseInt(verifiedTimestamp, 10);
      
      // Check if verification is still valid (30 days)
      if (now - verified < thirtyDaysInMs) {
        setIsVerified(true);
        return;
      }
    }
    
    // Show age gate if not verified or expired
    setIsVisible(true);
  }, []);

  const handleConfirm = () => {
    // Save verification to localStorage
    localStorage.setItem('age-verified', 'true');
    localStorage.setItem('age-verified-timestamp', Date.now().toString());
    
    // Set cookie for 30 days
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    document.cookie = `age-verified=true; expires=${expiryDate.toUTCString()}; path=/; SameSite=Strict`;
    
    setIsVisible(false);
    setIsVerified(true);
  };

  const handleExit = () => {
    // Redirect to safe site (Google)
    window.location.href = 'https://www.google.com';
  };

  if (isVerified || !isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/97 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl max-w-lg w-full p-10 shadow-2xl">
        {/* Logo/Brand */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] flex items-center justify-center">
            <span className="text-2xl font-black text-black">V</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Velled</h1>
            <p className="text-xs text-[var(--text-secondary)]">Premium Adult Entertainment</p>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Age Verification Required</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Please confirm you meet the following requirements:
          </p>
        </div>

        {/* Requirements List */}
        <div className="bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-xl p-6 mb-8">
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-[var(--accent-primary)] flex-shrink-0 mt-0.5" />
              <span className="text-sm text-[var(--text-secondary)]">
                I am <strong className="text-[var(--text-primary)]">at least 18 years old</strong>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-[var(--accent-primary)] flex-shrink-0 mt-0.5" />
              <span className="text-sm text-[var(--text-secondary)]">
                Adult content is <strong className="text-[var(--text-primary)]">legal in my jurisdiction</strong>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-[var(--accent-primary)] flex-shrink-0 mt-0.5" />
              <span className="text-sm text-[var(--text-secondary)]">
                I agree to the <strong className="text-[var(--text-primary)]">Terms of Service</strong>
              </span>
            </li>
          </ul>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={handleConfirm}
            className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-xl font-semibold text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Check className="w-5 h-5" />
            I Confirm - Enter Site
          </button>
          <button
            onClick={handleExit}
            className="w-full flex items-center justify-center gap-2 px-8 py-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-xl font-medium text-sm transition-colors"
          >
            <X className="w-4 h-4" />
            I am under 18 - Exit
          </button>
        </div>

        {/* Legal Notice */}
        <div className="mt-8 pt-6 border-t border-[var(--border-primary)]">
          <p className="text-xs text-center text-[var(--text-muted)] leading-relaxed">
            By entering, you agree to our{' '}
            <a href="/terms" className="text-[var(--accent-primary)] hover:underline">
              Terms of Service
            </a>
            {' '}and{' '}
            <a href="/privacy" className="text-[var(--accent-primary)] hover:underline">
              Privacy Policy
            </a>
            . This verification is valid for 30 days.
          </p>
        </div>

        {/* 18+ Badge */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/30 rounded-full">
            <AlertTriangle className="w-4 h-4 text-[var(--accent-primary)]" />
            <span className="text-xs font-semibold text-[var(--accent-primary)]">ADULTS ONLY • 18+</span>
          </div>
        </div>
      </div>
    </div>
  );
}
