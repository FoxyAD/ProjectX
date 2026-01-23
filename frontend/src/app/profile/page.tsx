/**
 * Profile Page
 * 
 * User profile page with tabs (Overview, Videos, About).
 * Protected route - requires authentication.
 * 
 * Features:
 * - User profile header with avatar and stats
 * - Tab navigation (Overview, Videos, About)
 * - Video grid for user's uploads
 * - Profile editing (own profile)
 * - Subscribe button (other profiles)
 * - Bio and social links
 * 
 * Route: /profile
 * Protected: Yes (authentication required)
 * 
 * @example
 * ```
 * URL: /profile
 * Access: Authenticated users only
 * ```
 */

'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { 
  User, Settings, Share2, Bell, Camera, MapPin, Globe, 
  Calendar, Eye, Video as VideoIcon, Play, Clock
} from 'lucide-react';
import { VideoCard } from '@/components/VideoCard';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import { logger } from '@/lib/logger';

type Tab = 'overview' | 'videos' | 'about';

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [bioExpanded, setBioExpanded] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  // Fetch user profile data
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await api.get('/users/me');
      return response.data;
    },
    enabled: isAuthenticated,
  });

  // Fetch user videos from backend
  const { data: userVideos = [], isLoading: videosLoading } = useQuery({
    queryKey: ['profile', 'videos'],
    queryFn: async () => {
      const response = await api.get('/users/me/videos', {
        params: { limit: 50, offset: 0 }
      });
      return response.data;
    },
    enabled: isAuthenticated && !!profile?.id,
  });

  // Fetch user stats from backend - calculate from user videos
  const { data: videoStats } = useQuery({
    queryKey: ['profile', 'stats'],
    queryFn: async () => {
      const response = await api.get('/users/me/videos', {
        params: { limit: 1000 } // Get all user videos for stats
      });
      const myVideos = response.data;
      const totalViews = myVideos.reduce((sum: number, v: any) => sum + (v.viewsCount || 0), 0);
      return {
        totalVideos: myVideos.length,
        totalViews: totalViews,
      };
    },
    enabled: isAuthenticated && !!profile?.id,
  });

  if (!isAuthenticated) {
    return null;
  }

  // Calculate if viewing own profile
  const isOwnProfile = profile?.id === user?.id;

  // Use API data - NO MORE MOCK DATA!
  const userData = {
    username: profile?.email?.split('@')[0] || 'user',
    displayName: profile?.displayName || profile?.email?.split('@')[0] || 'User',
    email: profile?.email || 'user@example.com',
    bio: profile?.bio || '',
    location: profile?.location || '',
    website: profile?.website || '',
    avatar: profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.email || 'default'}`,
    verified: profile?.verified || false,
    joinedDate: profile?.createdAt || new Date().toISOString(),
    stats: {
      uploads: videoStats?.totalVideos || 0,
      totalViews: videoStats?.totalViews?.toString() || '0',
      subscribers: profile?.subscribersCount?.toString() || '0',
      videos: videoStats?.totalVideos || 0,
    }
  };

  // Format join date nicely
  const formatJoinDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Format large numbers
  const formatNumber = (num: number | string) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toString();
  };

  return (
    <div className="min-h-screen">
      {/* Banner with subtle pattern */}
      <div className="relative h-[180px] overflow-hidden">
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.15) 0%, rgba(8, 145, 178, 0.25) 100%)',
          }}
        />
        {/* Subtle grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)',
            backgroundSize: '24px 24px'
          }}
        />
      </div>

      {/* Profile Content */}
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Profile Header Card */}
        <div className="relative -mt-20 mb-6">
          <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--bg-hover)] p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-32 h-32 rounded-xl border-4 border-[var(--bg-secondary)] bg-[var(--bg-primary)] shadow-lg overflow-hidden">
                  {userData.avatar ? (
                    <img src={userData.avatar} alt={userData.displayName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] flex items-center justify-center">
                      <User className="w-12 h-12 text-black" />
                    </div>
                  )}
                </div>
                {isOwnProfile && (
                  <button 
                    onClick={() => router.push('/settings')}
                    className="absolute -bottom-2 -right-2 w-9 h-9 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] rounded-lg flex items-center justify-center transition-colors shadow-lg"
                    title="Change Avatar"
                  >
                    <Camera className="w-4 h-4 text-black" />
                  </button>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="min-w-0">
                    {/* Name & Verification */}
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-2xl font-bold truncate">{userData.displayName}</h1>
                      {userData.verified && (
                        <div className="flex-shrink-0 w-5 h-5 bg-[var(--accent-primary)] rounded-full flex items-center justify-center">
                          <span className="text-black text-xs font-bold">✓</span>
                        </div>
                      )}
                    </div>

                    {/* Username & Join Date */}
                    <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-3">
                      <span className="text-[var(--accent-primary)]">@{userData.username}</span>
                      <span>•</span>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Joined {formatJoinDate(userData.joinedDate)}</span>
                    </div>

                    {/* Bio */}
                    {userData.bio && (
                      <p className="text-sm text-[var(--text-secondary)] max-w-lg line-clamp-2">
                        {userData.bio}
                      </p>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="flex-shrink-0">
                    {isOwnProfile ? (
                      <button 
                        onClick={() => router.push('/settings')}
                        className="h-10 px-5 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Settings className="w-4 h-4" />
                        Edit Profile
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button 
                          onClick={async () => {
                            try {
                              if (isSubscribed) {
                                await api.delete(`/users/${profile?.id}/subscribe`);
                                setIsSubscribed(false);
                              } else {
                                await api.post(`/users/${profile?.id}/subscribe`);
                                setIsSubscribed(true);
                              }
                            } catch (error) {
                              logger.error('Subscribe error', error);
                            }
                          }}
                          className={`h-10 px-5 ${isSubscribed ? 'bg-[var(--bg-primary)] border border-[var(--bg-hover)]' : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black'} text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors`}
                        >
                          <Bell className="w-4 h-4" />
                          {isSubscribed ? 'Subscribed' : 'Subscribe'}
                        </button>
                        <button className="h-10 w-10 bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] rounded-lg flex items-center justify-center transition-colors">
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="flex gap-6 mt-6 pt-5 border-t border-[var(--bg-hover)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center">
                  <Eye className="w-5 h-5 text-[var(--accent-primary)]" />
                </div>
                <div>
                  <div className="text-lg font-bold">{formatNumber(userData.stats.totalViews)}</div>
                  <div className="text-xs text-[var(--text-secondary)]">Total Views</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center">
                  <User className="w-5 h-5 text-[var(--accent-primary)]" />
                </div>
                <div>
                  <div className="text-lg font-bold">{formatNumber(userData.stats.subscribers)}</div>
                  <div className="text-xs text-[var(--text-secondary)]">Subscribers</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center">
                  <VideoIcon className="w-5 h-5 text-[var(--accent-primary)]" />
                </div>
                <div>
                  <div className="text-lg font-bold">{formatNumber(userData.stats.videos)}</div>
                  <div className="text-xs text-[var(--text-secondary)]">Videos</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[var(--bg-secondary)] rounded-lg border border-[var(--bg-hover)] mb-6">
          <div className="flex">
            {(['overview', 'videos', 'about'] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-medium capitalize transition-all relative ${
                  activeTab === tab
                    ? 'text-[var(--accent-primary)] bg-[var(--bg-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                } ${tab === 'overview' ? 'rounded-l-lg' : ''} ${tab === 'about' ? 'rounded-r-lg' : ''}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[var(--accent-primary)] rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="pb-16 min-h-[400px]">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              {/* Recent Videos */}
              <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--bg-hover)] p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-lg font-bold">Recent Videos</h2>
                  {userVideos.length > 4 && (
                    <button
                      onClick={() => setActiveTab('videos')}
                      className="text-sm text-[var(--accent-primary)] hover:text-[var(--accent-hover)]"
                    >
                      View All
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {videosLoading ? (
                    <div className="col-span-full text-center py-16 text-[var(--text-secondary)]">
                      Loading videos...
                    </div>
                  ) : userVideos.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-16">
                      <VideoIcon className="w-16 h-16 text-[var(--text-muted)] mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No videos yet</h3>
                      <p className="text-base text-[var(--text-secondary)] text-center">
                        Videos you upload will appear here
                      </p>
                    </div>
                  ) : (
                    userVideos.slice(0, 8).map((video: any) => (
                      <VideoCard
                        key={video.id}
                        {...video}
                        
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Videos Tab */}
          {activeTab === 'videos' && (
            <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--bg-hover)] p-6">
              {/* Filter Bar */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold">All Videos</h2>
                <select className="h-9 px-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg text-sm">
                  <option>Newest first</option>
                  <option>Oldest first</option>
                  <option>Most viewed</option>
                  <option>Most liked</option>
                </select>
              </div>

              {/* Videos Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {userVideos.length === 0 ? (
                  <div className="col-span-full flex flex-col items-center justify-center py-16">
                    <VideoIcon className="w-16 h-16 text-[var(--text-muted)] mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No videos yet</h3>
                    <p className="text-base text-[var(--text-secondary)] text-center">
                      Videos you upload will appear here
                    </p>
                  </div>
                ) : (
                  userVideos.map((video: any) => (
                    <VideoCard
                      key={video.id}
                      {...video}
                      
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* About Tab */}
          {activeTab === 'about' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Description Card */}
              <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--bg-hover)] p-6">
                <h3 className="text-lg font-bold mb-4">About</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {userData.bio || 'No bio yet.'}
                </p>
              </div>

              {/* Details Card */}
              <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--bg-hover)] p-6">
                <h3 className="text-lg font-bold mb-4">Details</h3>
                <div className="space-y-4">
                  {userData.location && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-[var(--accent-primary)]" />
                      </div>
                      <div>
                        <div className="text-xs text-[var(--text-secondary)]">Location</div>
                        <div className="text-sm">{userData.location}</div>
                      </div>
                    </div>
                  )}
                  {userData.website && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center">
                        <Globe className="w-4 h-4 text-[var(--accent-primary)]" />
                      </div>
                      <div>
                        <div className="text-xs text-[var(--text-secondary)]">Website</div>
                        <a
                          href={userData.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-[var(--accent-primary)] hover:underline"
                        >
                          {userData.website}
                        </a>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-[var(--accent-primary)]" />
                    </div>
                    <div>
                      <div className="text-xs text-[var(--text-secondary)]">Joined</div>
                      <div className="text-sm">{formatJoinDate(userData.joinedDate)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
