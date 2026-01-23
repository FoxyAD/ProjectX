'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { api } from '@/lib/api';
import { Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

interface NSFWSettings {
  enabled: boolean;
  threshold: number;
  autoFlag: boolean;
  autoReject: boolean;
}

export default function NSFWSettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<NSFWSettings>({
    enabled: true,
    threshold: 0.6,
    autoFlag: true,
    autoReject: false,
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Load current settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data } = await api.get('/admin/settings/nsfw');
        setSettings(data);
      } catch (error) {
        logger.error('Failed to load NSFW settings', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && user?.role === 'ADMIN') {
      loadSettings();
    }
  }, [isAuthenticated, user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/admin/settings/nsfw', settings);
      showToast.success('NSFW settings saved successfully!');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      showToast.error(err.response?.data?.message || 'Failed to save settings!');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-[var(--accent-primary)]" />
            <h1 className="text-3xl font-bold text-white">NSFW Detection Settings</h1>
          </div>
          <p className="text-gray-400">
            Configure automatic NSFW (Not Safe For Work) content detection using AI
          </p>
        </div>

        {/* Settings Card */}
        <div className="bg-[var(--bg-secondary)] rounded-lg border border-[var(--bg-hover)] p-6 space-y-6">
          
          {/* Enable/Disable */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">Enable NSFW Detection</h3>
              <p className="text-sm text-gray-400">
                Automatically analyze uploaded videos for NSFW content
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[var(--accent-primary)]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[var(--accent-primary)]"></div>
            </label>
          </div>

          <div className="h-px bg-[var(--bg-hover)]" />

          {/* Threshold */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Detection Threshold</h3>
                <p className="text-sm text-gray-400">
                  Minimum confidence score to flag content as NSFW (0.0 - 1.0)
                </p>
              </div>
              <div className="text-2xl font-bold text-[var(--accent-primary)]">
                {settings.threshold.toFixed(2)}
              </div>
            </div>
            
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.threshold}
              onChange={(e) => setSettings({ ...settings, threshold: parseFloat(e.target.value) })}
              disabled={!settings.enabled}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-[var(--accent-primary)]"
            />

            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>0.0 (Lenient)</span>
              <span>0.5 (Balanced)</span>
              <span>1.0 (Strict)</span>
            </div>

            {/* Threshold Guide */}
            <div className="mt-4 p-4 bg-[var(--bg-primary)] rounded-lg space-y-2">
              <div className="text-sm font-semibold text-white mb-2">Threshold Guide:</div>
              <div className="text-xs text-gray-400 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-green-400">0.0 - 0.4:</span>
                  <span>Lenient - May miss some NSFW content</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-yellow-400">0.4 - 0.7:</span>
                  <span>Balanced - Recommended for most sites</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-red-400">0.7 - 1.0:</span>
                  <span>Strict - May flag some safe content</span>
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--bg-hover)]" />

          {/* Auto-Flag */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">Auto-Flag Content</h3>
              <p className="text-sm text-gray-400">
                Automatically flag videos exceeding threshold for moderation review
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoFlag}
                onChange={(e) => setSettings({ ...settings, autoFlag: e.target.checked })}
                disabled={!settings.enabled}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[var(--accent-primary)]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[var(--accent-primary)] disabled:opacity-50"></div>
            </label>
          </div>

          {/* Auto-Reject */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
                Auto-Reject Content
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </h3>
              <p className="text-sm text-gray-400">
                <span className="text-red-400 font-semibold">Danger:</span> Automatically reject videos exceeding threshold (no manual review)
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoReject}
                onChange={(e) => setSettings({ ...settings, autoReject: e.target.checked })}
                disabled={!settings.enabled}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-red-500 disabled:opacity-50"></div>
            </label>
          </div>

          {settings.autoReject && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <div className="flex items-center gap-2 text-red-400 text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-semibold">Warning:</span>
                Auto-reject is enabled. Videos will be rejected automatically without manual review.
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" />
            How NSFW Detection Works
          </h3>
          <div className="text-sm text-gray-300 space-y-2">
            <p>
              • AI model analyzes video thumbnails and frames for NSFW content
            </p>
            <p>
              • Returns a confidence score between 0.0 (safe) and 1.0 (NSFW)
            </p>
            <p>
              • Scores above threshold trigger configured actions
            </p>
            <p>
              • All detection results are logged and can be reviewed in video management
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
