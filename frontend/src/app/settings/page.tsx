'use client';
import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Check, X, Upload, User } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

type Tab = 'account' | 'privacy' | 'playback' | 'notifications';

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button
    onClick={onChange}
    className={`w-11 h-6 rounded-full relative transition-colors ${
      checked ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-hover)]'
    }`}
  >
    <div
      className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow ${
        checked ? 'translate-x-6 left-0.5' : 'left-0.5'
      }`}
    />
  </button>
);

export default function SettingsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('account');
  const [successToastVisible, setSuccessToastVisible] = useState(false);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profileVisibility, setProfileVisibility] = useState('public');
  const [watchHistory, setWatchHistory] = useState(true);
  const [showFavorites, setShowFavorites] = useState(true);
  const [activityStatus, setActivityStatus] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [defaultQuality, setDefaultQuality] = useState('auto');
  const [playbackSpeed, setPlaybackSpeed] = useState('1');
  const [subtitles, setSubtitles] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [newUploads, setNewUploads] = useState(true);
  const [comments, setComments] = useState(true);
  const [likes, setLikes] = useState(false);
  const [replies, setReplies] = useState(true);

  // Load user profile from backend
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await api.get('/users/me');
      return data;
    },
    enabled: isAuthenticated,
  });

  // Load user settings from backend
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/settings');
      return data;
    },
    enabled: isAuthenticated,
  });

  // Load profile data into state when it arrives
  useEffect(() => {
    if (profile) {
      setUsername(profile.username || '');
      setDisplayName(profile.displayName || '');
      setAvatarPreview(profile.avatar || null);
    }
  }, [profile]);

  // Load settings data into state when it arrives
  useEffect(() => {
    if (settings) {
      // Privacy
      setProfileVisibility(settings.profileVisibility || 'public');
      setWatchHistory(settings.saveWatchHistory ?? true);
      setShowFavorites(settings.showFavoritesPublicly ?? true);
      setActivityStatus(settings.showActivityStatus ?? false);
      // Playback
      setAutoplay(settings.autoplay ?? true);
      setDefaultQuality(settings.defaultQuality || 'auto');
      setPlaybackSpeed(settings.playbackSpeed || '1');
      setSubtitles(settings.alwaysShowSubtitles ?? false);
      setTheaterMode(settings.defaultTheaterMode ?? false);
      // Notifications
      setEmailNotifs(settings.emailNotifications ?? true);
      setNewUploads(settings.notifyNewUploads ?? true);
      setComments(settings.notifyComments ?? true);
      setLikes(settings.notifyLikes ?? false);
      setReplies(settings.notifyReplies ?? true);
    }
  }, [settings]);

  // Avatar upload mutation
  const avatarUploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await api.post('/users/me/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return data;
    },
    onSuccess: (data) => {
      showToast.success('Avatar uploaded successfully!');
      setAvatarPreview(data.avatarUrl);
      setAvatarFile(null);
    },
    onError: () => {
      showToast.error('Failed to upload avatar');
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast.error('File size must be less than 5MB');
        return;
      }
      // Validate file type
      if (!file.type.startsWith('image/')) {
        showToast.error('Please select an image file');
        return;
      }
      setAvatarFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUpload = () => {
    if (avatarFile) {
      avatarUploadMutation.mutate(avatarFile);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const handleSave = async () => {
    try {
      // Save profile (username, displayName)
      await api.put('/users/me', {
        displayName,
        username,
      });

      // Save all settings
      await api.put('/users/me/settings', {
        // Privacy
        profileVisibility,
        saveWatchHistory: watchHistory,
        showFavoritesPublicly: showFavorites,
        showActivityStatus: activityStatus,
        // Playback
        autoplay,
        defaultQuality,
        playbackSpeed,
        alwaysShowSubtitles: subtitles,
        defaultTheaterMode: theaterMode,
        // Notifications
        emailNotifications: emailNotifs,
        notifyNewUploads: newUploads,
        notifyComments: comments,
        notifyLikes: likes,
        notifyReplies: replies,
      });
      
      showToast.success('Settings saved successfully!');
      setSuccessToastVisible(true);
      setTimeout(() => setSuccessToastVisible(false), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      showToast.error('Failed to save settings');
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="max-w-[900px] mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-base text-[var(--text-secondary)]">
          Manage your account preferences and privacy settings
        </p>
      </div>

      <div className="flex gap-8 border-b border-[var(--bg-hover)] mb-8">
        {(['account', 'privacy', 'playback', 'notifications'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-4 text-base font-medium capitalize relative transition-colors whitespace-nowrap ${
              activeTab === tab
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent-primary)]" />
            )}
          </button>
        ))}
      </div>

      {activeTab === 'account' && (
        <div>
          <h2 className="text-xl font-bold mb-5">Account Settings</h2>
          <div className="divide-y divide-[var(--bg-hover)]">
            {/* Avatar Upload */}
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Profile Picture</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Upload a profile picture (JPG, PNG, max 5MB)
                </div>
              </div>
              <div className="flex items-center gap-4">
                {/* Avatar Preview */}
                <div className="w-20 h-20 rounded-full bg-[var(--bg-secondary)] border-2 border-[var(--bg-hover)] flex items-center justify-center overflow-hidden">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-[var(--text-muted)]" />
                  )}
                </div>
                
                {/* Upload Controls */}
                <div className="flex flex-col gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="h-9 px-4 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Choose File
                  </button>
                  {avatarFile && (
                    <button
                      onClick={handleAvatarUpload}
                      disabled={avatarUploadMutation.isPending}
                      className="h-9 px-4 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                    >
                      {avatarUploadMutation.isPending ? 'Uploading...' : 'Upload Avatar'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Email address</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Your email is used for login and notifications
                </div>
              </div>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                className="w-[200px] h-10 px-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm opacity-50"
              />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Username</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Your unique identifier across the platform
                </div>
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={20}
                className="w-[200px] h-10 px-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
              />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Display name</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  This is how your name appears to other users
                </div>
              </div>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
                className="w-[200px] h-10 px-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'privacy' && (
        <div>
          <h2 className="text-xl font-bold mb-5">Privacy Settings</h2>
          <div className="divide-y divide-[var(--bg-hover)]">
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Profile visibility</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Control who can see your profile and videos
                </div>
              </div>
              <select
                value={profileVisibility}
                onChange={(e) => setProfileVisibility(e.target.value)}
                className="w-[200px] h-10 px-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Save watch history</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Keep track of videos you've watched for recommendations
                </div>
              </div>
              <Toggle checked={watchHistory} onChange={() => setWatchHistory(!watchHistory)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Show favorites publicly</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Allow others to see your favorite videos
                </div>
              </div>
              <Toggle checked={showFavorites} onChange={() => setShowFavorites(!showFavorites)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Show activity status</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Let others see when you're online
                </div>
              </div>
              <Toggle checked={activityStatus} onChange={() => setActivityStatus(!activityStatus)} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'playback' && (
        <div>
          <h2 className="text-xl font-bold mb-5">Playback Settings</h2>
          <div className="divide-y divide-[var(--bg-hover)]">
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Autoplay</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Automatically play the next recommended video
                </div>
              </div>
              <Toggle checked={autoplay} onChange={() => setAutoplay(!autoplay)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Default video quality</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Choose the default playback quality for videos
                </div>
              </div>
              <select
                value={defaultQuality}
                onChange={(e) => setDefaultQuality(e.target.value)}
                className="w-[200px] h-10 px-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
              >
                <option value="auto">Auto (Recommended)</option>
                <option value="2160p">4K (2160p)</option>
                <option value="1080p">HD 1080p</option>
                <option value="720p">HD 720p</option>
                <option value="480p">SD 480p</option>
                <option value="360p">SD 360p</option>
              </select>
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Default playback speed</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Set your preferred playback speed
                </div>
              </div>
              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(e.target.value)}
                className="w-[200px] h-10 px-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
              >
                <option value="0.25">0.25x</option>
                <option value="0.5">0.5x</option>
                <option value="0.75">0.75x</option>
                <option value="1">Normal (1x)</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
                <option value="1.75">1.75x</option>
                <option value="2">2x</option>
              </select>
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Always show subtitles</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Display subtitles automatically when available
                </div>
              </div>
              <Toggle checked={subtitles} onChange={() => setSubtitles(!subtitles)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Default to theater mode</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Start videos in theater mode by default
                </div>
              </div>
              <Toggle checked={theaterMode} onChange={() => setTheaterMode(!theaterMode)} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div>
          <h2 className="text-xl font-bold mb-5">Notification Preferences</h2>
          <div className="divide-y divide-[var(--bg-hover)]">
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Email notifications</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Receive updates and alerts via email
                </div>
              </div>
              <Toggle checked={emailNotifs} onChange={() => setEmailNotifs(!emailNotifs)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">New uploads from subscriptions</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Get notified when channels you follow upload new content
                </div>
              </div>
              <Toggle checked={newUploads} onChange={() => setNewUploads(!newUploads)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Comments on your videos</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Receive notifications for new comments
                </div>
              </div>
              <Toggle checked={comments} onChange={() => setComments(!comments)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Likes on your videos</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Get notified when someone likes your video
                </div>
              </div>
              <Toggle checked={likes} onChange={() => setLikes(!likes)} />
            </div>
            <div className="flex justify-between items-start gap-6 py-5">
              <div className="flex-1">
                <div className="text-base font-semibold mb-1">Replies to your comments</div>
                <div className="text-sm text-[var(--text-secondary)]">
                  Be notified when someone replies to you
                </div>
              </div>
              <Toggle checked={replies} onChange={() => setReplies(!replies)} />
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end pt-6 border-t border-[var(--bg-hover)] mt-8">
        <button
          onClick={handleSave}
          className="h-10 px-6 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-sm font-semibold rounded-lg transition-colors"
        >
          Save Changes
        </button>
      </div>

      <div className="mt-12 p-6 bg-[rgba(239,68,68,0.05)] border border-[rgba(239,68,68,0.2)] rounded-xl">
        <h3 className="text-lg font-bold text-[var(--error)] flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5" />
          Danger Zone
        </h3>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <button className="h-10 px-5 bg-transparent border-2 border-[var(--error)] text-[var(--error)] hover:bg-[rgba(239,68,68,0.1)] text-sm font-semibold rounded-lg transition-colors">
          Delete Account
        </button>
      </div>

      {successToastVisible && (
        <div className="fixed bottom-6 right-6 w-[350px] p-4 px-5 bg-[var(--bg-elevated)] border border-[var(--success)] rounded-lg shadow-xl flex items-center gap-3 z-[9999]">
          <Check className="w-5 h-5 text-[var(--success)] flex-shrink-0" />
          <span className="text-sm flex-1">Settings saved successfully</span>
          <button onClick={() => setSuccessToastVisible(false)}>
            <X className="w-5 h-5 text-[var(--text-muted)] hover:text-[var(--text-primary)]" />
          </button>
        </div>
      )}
    </div>
  );
}
