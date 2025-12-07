'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { api } from '@/lib/api';
import {
  Video,
  DollarSign,
  Shield,
  TrendingUp,
  Users,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { showToast } from '@/lib/toast';

export default function CreatorRegisterPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    socialLinks: '',
    websiteUrl: '',
    contentCategory: '',
    acceptTerms: false,
    acceptMonetization: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/users/apply-creator', formData);
      showToast.success('Application submitted successfully! We will review your application and notify you soon.');
      router.push('/creator');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to submit application!');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    router.push('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-hover)] rounded-2xl mb-4">
            <Video className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">
            Become a Creator
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Join thousands of creators earning from their content. Upload videos, build your audience, and monetize your passion.
          </p>
        </div>

        {/* Benefits Section */}
        {step === 1 && (
          <div className="space-y-8">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Benefit 1 */}
              <div className="bg-[var(--bg-secondary)] p-6 rounded-xl border border-[var(--bg-hover)]">
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-4">
                  <DollarSign className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Earn Money</h3>
                <p className="text-gray-400 text-sm">
                  Get paid for views, subscriptions, and tips from your fans
                </p>
              </div>

              {/* Benefit 2 */}
              <div className="bg-[var(--bg-secondary)] p-6 rounded-xl border border-[var(--bg-hover)]">
                <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Grow Your Audience</h3>
                <p className="text-gray-400 text-sm">
                  Reach millions of viewers and build a loyal fanbase
                </p>
              </div>

              {/* Benefit 3 */}
              <div className="bg-[var(--bg-secondary)] p-6 rounded-xl border border-[var(--bg-hover)]">
                <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Full Control</h3>
                <p className="text-gray-400 text-sm">
                  Own your content and manage your channel your way
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-gradient-to-r from-[var(--accent-primary)]/10 to-[var(--accent-hover)]/10 border border-[var(--accent-primary)]/30 rounded-xl p-8">
              <div className="grid md:grid-cols-3 gap-8 text-center">
                <div>
                  <div className="text-3xl font-bold text-[var(--accent-primary)] mb-1">10,000+</div>
                  <div className="text-sm text-gray-400">Active Creators</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[var(--accent-primary)] mb-1">$2.5M+</div>
                  <div className="text-sm text-gray-400">Paid to Creators</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[var(--accent-primary)] mb-1">50M+</div>
                  <div className="text-sm text-gray-400">Monthly Views</div>
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--bg-hover)] p-6">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-[var(--accent-primary)]" />
                Creator Requirements
              </h3>
              <ul className="space-y-3 text-gray-300">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Be at least 18 years old</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Have original content to upload</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Comply with our community guidelines and terms of service</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Provide valid payment information for monetization</span>
                </li>
              </ul>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setStep(2)}
                className="px-8 py-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black font-semibold rounded-lg transition-colors text-lg"
              >
                Start Application
              </button>
            </div>
          </div>
        )}

        {/* Application Form */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--bg-hover)] p-8 space-y-6">
            
            <h2 className="text-2xl font-bold text-white mb-6">Creator Application</h2>

            {/* Display Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Display Name / Channel Name *
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={50}
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                placeholder="Your Creator Name"
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                About You & Your Content * (min 50 characters)
              </label>
              <textarea
                required
                minLength={50}
                maxLength={500}
                rows={5}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Tell us about yourself and the type of content you create..."
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[var(--accent-primary)] resize-none"
              />
              <div className="text-xs text-gray-500 mt-1">
                {formData.bio.length}/500 characters
              </div>
            </div>

            {/* Content Category */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Content Category *
              </label>
              <select
                required
                value={formData.contentCategory}
                onChange={(e) => setFormData({ ...formData, contentCategory: e.target.value })}
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-white focus:outline-none focus:border-[var(--accent-primary)]"
              >
                <option value="">Select a category...</option>
                <option value="entertainment">Entertainment</option>
                <option value="education">Education</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="gaming">Gaming</option>
                <option value="fitness">Fitness & Health</option>
                <option value="adult">Adult Content</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Social Links */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Social Media Links (Optional)
              </label>
              <input
                type="text"
                value={formData.socialLinks}
                onChange={(e) => setFormData({ ...formData, socialLinks: e.target.value })}
                placeholder="https://twitter.com/you, https://instagram.com/you"
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            {/* Website URL */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Portfolio / Website (Optional)
              </label>
              <input
                type="url"
                value={formData.websiteUrl}
                onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                placeholder="https://yourwebsite.com"
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="h-px bg-[var(--bg-hover)]" />

            {/* Terms */}
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.acceptTerms}
                  onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                  className="mt-1 w-5 h-5 rounded border-gray-600 text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                />
                <span className="text-sm text-gray-300">
                  I accept the <a href="/terms" className="text-[var(--accent-primary)] hover:underline">Creator Terms & Conditions</a> and <a href="/community-guidelines" className="text-[var(--accent-primary)] hover:underline">Community Guidelines</a>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.acceptMonetization}
                  onChange={(e) => setFormData({ ...formData, acceptMonetization: e.target.checked })}
                  className="mt-1 w-5 h-5 rounded border-gray-600 text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                />
                <span className="text-sm text-gray-300">
                  I accept the <a href="/monetization-agreement" className="text-[var(--accent-primary)] hover:underline">Monetization Agreement</a> and understand that payouts are subject to platform fees
                </span>
              </label>
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 px-6 py-3 bg-[var(--bg-hover)] hover:bg-[var(--bg-primary)] text-white font-medium rounded-lg transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
