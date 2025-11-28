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

  return (
    <div className="min-h-screen">
      {/* Banner */}
      <div 
        className="relative h-[200px] md:h-[200px] overflow-hidden"
        style={{
          background: 'linear-gradient(to bottom right, var(--accent-primary), var(--accent-dark))'
        }}
      />

      {/* Profile Content */}
      <div className="max-w-[1280px] mx-auto px-8 md:px-8 relative" style={{ top: '-60px' }}>
        {/* Profile Info */}
        <div className="flex flex-col md:flex-row md:items-start gap-6 mb-4">
          {/* Avatar */}
          <div className="relative">
            <div className="w-30 h-30 md:w-30 md:h-30 rounded-full border-4 border-[var(--bg-primary)] bg-[var(--bg-secondary)] shadow-xl overflow-hidden">
              {userData.avatar ? (
                <img src={userData.avatar} alt={userData.displayName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] flex items-center justify-center">
                  <User className="w-16 h-16 text-black" />
                </div>
              )}
            </div>
            {isOwnProfile && (
              <button 
                onClick={() => router.push('/settings')}
                className="absolute bottom-0 right-0 w-8 h-8 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] border-2 border-[var(--bg-primary)] rounded-full flex items-center justify-center transition-colors"
                title="Edit Profile"
              >
                <Camera className="w-4 h-4 text-black" />
              </button>
            )}
          </div>

          {/* User Info */}
          <div className="flex-1">
            {/* Username & Actions */}
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                {/* Username with verification */}
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-3xl md:text-3xl font-bold">{userData.displayName}</h1>
                  {userData.verified && (
                    <div className="w-6 h-6 bg-[var(--accent-primary)] rounded-full flex items-center justify-center">
                      <span className="text-black text-xs font-bold">✓</span>
                    </div>
                  )}
                </div>

                {/* Handle & Join Date */}
                <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)] mb-4">
                  <span>@{userData.username}</span>
                  <span>•</span>
                  <span>Joined {userData.joinedDate}</span>
                </div>

                {/* Bio */}
                {userData.bio && (
                  <div className="max-w-[600px]">
                    <p className={`text-base leading-relaxed whitespace-pre-wrap ${!bioExpanded ? 'line-clamp-3' : ''}`}>
                      {userData.bio}
                    </p>
                    {userData.bio.length > 150 && (
                      <button
                        onClick={() => setBioExpanded(!bioExpanded)}
                        className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] text-sm mt-1"
                      >
                        {bioExpanded ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}

                {/* Statistics */}
                <div className="flex gap-8 md:gap-8 mt-5">
                  <div className="flex flex-col">
                    <span className="text-2xl md:text-2xl font-bold">{userData.stats.totalViews}</span>
                    <span className="text-sm text-[var(--text-secondary)] mt-1">Total Views</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-2xl md:text-2xl font-bold">{userData.stats.subscribers}</span>
                    <span className="text-sm text-[var(--text-secondary)] mt-1">Subscribers</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-2xl md:text-2xl font-bold">{userData.stats.videos}</span>
                    <span className="text-sm text-[var(--text-secondary)] mt-1">Videos</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col md:flex-row gap-3 mt-6 md:mt-0">
                {isOwnProfile ? (
                  <button 
                    onClick={() => router.push('/settings')}
                    className="h-10 px-6 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    Edit Profile
                  </button>
                ) : (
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
                        console.error('Subscribe error:', error);
                      }
                    }}
                    className={`h-10 px-6 ${isSubscribed ? 'bg-[var(--bg-secondary)] border border-[var(--bg-hover)]' : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black'} text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors`}
                  >
                    <Bell className="w-4 h-4" />
                    {isSubscribed ? 'Subscribed' : 'Subscribe'}
                  </button>
                )}
                {!isOwnProfile && (
                  <button className="h-10 px-5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] text-sm rounded-lg flex items-center gap-2 transition-colors">
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="sticky top-16 bg-[var(--bg-primary)] z-10 border-b border-[var(--bg-hover)] mt-8">
          <div className="flex gap-8 overflow-x-auto">
            {(['overview', 'videos', 'about'] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 text-base font-medium capitalize whitespace-nowrap relative transition-colors ${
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
        </div>

        {/* Tab Content */}
        <div className="pt-8 px-8 pb-16 min-h-[400px]">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              {/* Recent Videos */}
              <div>
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-bold">Recent Videos</h2>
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
                        creator={video.creator?.username}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Videos Tab */}
          {activeTab === 'videos' && (
            <div>
              {/* Filter Bar */}
              <div className="flex justify-between items-center mb-6 p-4 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg">
                <select className="w-[200px] h-10 px-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-md text-sm">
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
                      creator={video.creator?.username}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* About Tab */}
          {activeTab === 'about' && (
            <div className="max-w-[800px] mx-auto">
              <div className="space-y-8">
                {/* Description */}
                <div>
                  <h3 className="text-lg font-bold mb-3">Description</h3>
                  <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                    {userData.bio}
                  </p>
                </div>

                {/* Details */}
                <div>
                  <h3 className="text-lg font-bold mb-3">Details</h3>
                  <div className="space-y-3">
                    {userData.location && (
                      <div className="flex items-center gap-3 text-base">
                        <MapPin className="w-5 h-5 text-[var(--text-secondary)]" />
                        <span className="text-[var(--text-secondary)]">Location:</span>
                        <span>{userData.location}</span>
                      </div>
                    )}
                    {userData.website && (
                      <div className="flex items-center gap-3 text-base">
                        <Globe className="w-5 h-5 text-[var(--text-secondary)]" />
                        <span className="text-[var(--text-secondary)]">Website:</span>
                        <a
                          href={userData.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--accent-primary)] hover:text-[var(--accent-hover)] underline"
                        >
                          {userData.website}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-base">
                      <Calendar className="w-5 h-5 text-[var(--text-secondary)]" />
                      <span className="text-[var(--text-secondary)]">Joined:</span>
                      <span>{userData.joinedDate}</span>
                    </div>
                    <div className="flex items-center gap-3 text-base">
                      <Eye className="w-5 h-5 text-[var(--text-secondary)]" />
                      <span className="text-[var(--text-secondary)]">Total Views:</span>
                      <span>{userData.stats.totalViews}</span>
                    </div>
                    <div className="flex items-center gap-3 text-base">
                      <VideoIcon className="w-5 h-5 text-[var(--text-secondary)]" />
                      <span className="text-[var(--text-secondary)]">Videos:</span>
                      <span>{userData.stats.videos}</span>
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
