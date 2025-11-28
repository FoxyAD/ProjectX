'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Settings as SettingsIcon, HardDrive, Server, Cloud, Save, TestTube2 } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

type StorageProvider = 'local' | 'sftp' | 's3' | 'wasabi' | 'r2' | 'backblaze';

interface StorageConfig {
  provider: StorageProvider;
  local?: {
    basePath: string;
    baseUrl: string;
  };
  sftp?: {
    host?: string;
    port?: number;
    username?: string;
    password?: string;
    basePath?: string;
    publicUrl?: string;
  };
  s3?: {
    region: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
    endpoint?: string;
  };
}

export default function AdminSettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'storage'>('storage');
  const [selectedProvider, setSelectedProvider] = useState<StorageProvider>('local');
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [config, setConfig] = useState<StorageConfig>({
    provider: 'local',
    local: {
      basePath: './storage',
      baseUrl: 'http://localhost:3000/storage',
    },
  });
  const [loading, setLoading] = useState(true);


  // Auth check
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Load settings from backend on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data } = await api.get('/admin/settings/storage');
        // CRITICAL FIX: Convert port to number when loading from backend!
        if (data.sftp && data.sftp.port) {
          data.sftp.port = parseInt(String(data.sftp.port), 10);
        }
        setConfig(data);
        setSelectedProvider(data.provider as StorageProvider);
      } catch (error) {
        // Failed to load settings - silent fail
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && user?.role === 'ADMIN') {
      loadSettings();
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--accent-primary)] border-t-transparent"></div>
      </div>
    );
  }

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const payload: any = { provider: selectedProvider };
      
      // Map config to DTO format (same as handleSave)
      if (selectedProvider === 'local') {
        payload.localBasePath = config.local?.basePath || './storage';
        payload.localBaseUrl = config.local?.baseUrl || 'http://localhost:3000/storage';
      } else if (selectedProvider === 'sftp') {
        // CRITICAL FIX: ALWAYS map fields when provider is sftp, use defaults if config missing
        payload.sftpHost = config.sftp?.host || '';
        payload.sftpPort = parseInt(String(config.sftp?.port || '22'), 10);
        payload.sftpUsername = config.sftp?.username || '';
        payload.sftpPassword = config.sftp?.password || '';
        payload.sftpBasePath = config.sftp?.basePath || '/';
        payload.sftpPublicUrl = config.sftp?.publicUrl || '';
      } else if (['s3', 'wasabi', 'r2', 'backblaze'].includes(selectedProvider)) {
        payload.s3Region = config.s3?.region || '';
        payload.s3Bucket = config.s3?.bucket || '';
        payload.s3AccessKeyId = config.s3?.accessKeyId || '';
        payload.s3SecretAccessKey = config.s3?.secretAccessKey || '';
        payload.s3Endpoint = config.s3?.endpoint || '';
      }

      const { data } = await api.post('/admin/settings/storage/test', payload);
      showToast.success(data.message || 'Connection test successful!');
    } catch (error: any) {
      showToast.error(error.response?.data?.message || 'Connection test failed!');
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: any = { provider: selectedProvider };
      
      // Map config to DTO format
      // CRITICAL FIX: Always send fields if provider matches, even if config object is undefined
      if (selectedProvider === 'local') {
        payload.localBasePath = config.local?.basePath || './storage';
        payload.localBaseUrl = config.local?.baseUrl || 'http://localhost:3000/storage';
      } else if (selectedProvider === 'sftp') {
        // CRITICAL: Send all SFTP fields, even if config.sftp is undefined
        // CRITICAL FIX: Convert port to NUMBER!
        payload.sftpHost = config.sftp?.host || '';
        payload.sftpPort = parseInt(String(config.sftp?.port || '22'), 10);
        payload.sftpUsername = config.sftp?.username || '';
        payload.sftpPassword = config.sftp?.password || '';
        payload.sftpBasePath = config.sftp?.basePath || '/';
        payload.sftpPublicUrl = config.sftp?.publicUrl || '';
      } else if (['s3', 'wasabi', 'r2', 'backblaze'].includes(selectedProvider)) {
        // CRITICAL: Send all S3 fields
        payload.s3Region = config.s3?.region || '';
        payload.s3Bucket = config.s3?.bucket || '';
        payload.s3AccessKeyId = config.s3?.accessKeyId || '';
        payload.s3SecretAccessKey = config.s3?.secretAccessKey || '';
        payload.s3Endpoint = config.s3?.endpoint || '';
      }

      const { data } = await api.post('/admin/settings/storage', payload);
      showToast.success(data.message || 'Settings saved successfully!');
    } catch (error: any) {
      showToast.error(error.response?.data?.message || 'Failed to save settings!');
    } finally {
      setSaving(false);
    }
  };

  const renderStorageForm = () => {
    switch (selectedProvider) {
      case 'local':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Base Path</label>
              <input
                type="text"
                value={config.local?.basePath || ''}
                onChange={(e) => setConfig({ ...config, local: { ...config.local!, basePath: e.target.value } })}
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                placeholder="./storage"
              />
              <p className="text-xs text-[var(--text-secondary)] mt-1">Local filesystem path for file storage</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Base URL</label>
              <input
                type="text"
                value={config.local?.baseUrl || ''}
                onChange={(e) => setConfig({ ...config, local: { ...config.local!, baseUrl: e.target.value } })}
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                placeholder="http://localhost:3000/storage"
              />
              <p className="text-xs text-[var(--text-secondary)] mt-1">Public URL for accessing stored files</p>
            </div>
          </div>
        );

      case 'sftp':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Host</label>
                <input
                  type="text"
                  value={config.sftp?.host || ''}
                  onChange={(e) => setConfig({ ...config, sftp: { ...(config.sftp || {}), host: e.target.value } })}
                  className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                  placeholder="sftp.example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Port</label>
                <input
                  type="number"
                  value={config.sftp?.port || 22}
                  onChange={(e) => {
                    const portNum = parseInt(e.target.value, 10) || 22;
                    setConfig({ 
                      ...config, 
                      sftp: { 
                        ...(config.sftp || { host: '', username: '', password: '', basePath: '/', publicUrl: '' }), 
                        port: portNum 
                      } 
                    });
                  }}
                  className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                  placeholder="22"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Username</label>
                <input
                  type="text"
                  value={config.sftp?.username || ''}
                  onChange={(e) => setConfig({ ...config, sftp: { ...(config.sftp || {}), username: e.target.value } })}
                  className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                  placeholder="username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <input
                  type="password"
                  value={config.sftp?.password || ''}
                  onChange={(e) => setConfig({ ...config, sftp: { ...(config.sftp || {}), password: e.target.value } })}
                  className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Base Path</label>
              <input
                type="text"
                value={config.sftp?.basePath || ''}
                onChange={(e) => setConfig({ ...config, sftp: { ...(config.sftp || {}), basePath: e.target.value } })}
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                placeholder="/home/user/storage"
              />
            </div>
          </div>
        );

      case 's3':
      case 'wasabi':
      case 'r2':
      case 'backblaze':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Region</label>
              <input
                type="text"
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                placeholder="us-east-1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Bucket Name</label>
              <input
                type="text"
                className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                placeholder="my-bucket"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Access Key ID</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                  placeholder="AKIAIOSFODNN7EXAMPLE"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Secret Access Key</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>
            {selectedProvider !== 's3' && (
              <div>
                <label className="block text-sm font-medium mb-2">Custom Endpoint</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
                  placeholder={
                    selectedProvider === 'wasabi' ? 's3.wasabisys.com' :
                    selectedProvider === 'r2' ? 'https://<account-id>.r2.cloudflarestorage.com' :
                    's3.us-west-000.backblazeb2.com'
                  }
                />
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">Settings</h1>
          <p className="text-[var(--text-secondary)]">Manage system configuration</p>
        </div>

        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <h2 className="text-xl font-bold mb-6">Storage Configuration</h2>

          {/* Provider Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-3">Storage Provider</label>
            <div className="grid grid-cols-3 gap-3">
              {(['local', 'sftp', 's3', 'wasabi', 'r2', 'backblaze'] as StorageProvider[]).map((provider) => (
                <button
                  key={provider}
                  onClick={() => setSelectedProvider(provider)}
                  className={`px-4 py-3 rounded-lg border-2 transition-all ${
                    selectedProvider === provider
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                      : 'border-[var(--bg-hover)] hover:border-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    {provider === 'local' ? <HardDrive className="w-5 h-5" /> :
                     provider === 'sftp' ? <Server className="w-5 h-5" /> :
                     <Cloud className="w-5 h-5" />}
                    <span className="font-medium capitalize">{provider}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Provider Form */}
          {renderStorageForm()}

          {/* Actions */}
          <div className="flex gap-3 mt-6 pt-6 border-t border-[var(--bg-hover)]">
            <button
              onClick={handleTestConnection}
              disabled={testing}
              className="flex items-center gap-2 px-6 py-3 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              <TestTube2 className="w-5 h-5" />
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
