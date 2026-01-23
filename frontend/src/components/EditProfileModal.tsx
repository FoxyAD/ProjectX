'use client';

import { useState, useEffect } from 'react';
import { X, Upload, Camera } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: any;
  onUpdate: () => void;
}

export function EditProfileModal({ isOpen, onClose, profile, onUpdate }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    location: '',
    website: '',
  });
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        bio: profile.bio || '',
        location: profile.location || '',
        website: profile.website || '',
      });
      setAvatarPreview(profile.avatar || '');
      setAvatarFile(null);
    }
  }, [profile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Upload avatar if file selected
      if (avatarFile) {
        const formDataAvatar = new FormData();
        formDataAvatar.append('avatar', avatarFile);
        await api.post('/users/me/avatar', formDataAvatar, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      }

      // Update other profile fields
      await api.put('/users/me', formData);
      onUpdate();
      onClose();
    } catch (error: any) {
      logger.error('Failed to update profile', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update profile';
      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-[600px] bg-[var(--bg-primary)] rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-[var(--bg-hover)] bg-[var(--bg-primary)]">
          <h2 className="text-2xl font-bold">Edit Profile</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[var(--bg-hover)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="relative">
              <div className="w-30 h-30 rounded-full border-4 border-[var(--bg-hover)] overflow-hidden bg-[var(--bg-secondary)]">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-dark)] flex items-center justify-center">
                    <Camera className="w-12 h-12 text-black" />
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="h-10 px-5 bg-[var(--bg-secondary)] border border-dashed border-[var(--bg-hover)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] rounded-lg text-sm transition-colors cursor-pointer flex items-center justify-center gap-2">
                <Upload className="w-4 h-4" />
                <span>{avatarFile ? avatarFile.name : 'Choose Avatar Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-[var(--text-secondary)] text-center">
                {avatarFile ? `Selected: ${avatarFile.name}` : 'JPG, PNG, GIF or WEBP (max 5MB)'}
              </p>
            </div>
          </div>

          {/* Display Name */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Display Name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              maxLength={50}
              className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-base focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
            />
          </div>

          {/* Bio */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
              maxLength={500}
              className="w-full px-4 py-3 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-base resize-none focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
              placeholder="Tell us about yourself..."
            />
            <p className="text-xs text-[var(--text-secondary)] mt-1 text-right">
              {formData.bio.length}/500
            </p>
          </div>

          {/* Email (Disabled) */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={profile?.email || ''}
              disabled
              className="w-full h-12 px-4 bg-[var(--bg-elevated)] border border-[var(--bg-hover)] rounded-lg text-base opacity-50 cursor-not-allowed"
            />
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Email cannot be changed here
            </p>
          </div>

          {/* Location */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              maxLength={100}
              placeholder="City, Country"
              className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-base focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
            />
          </div>

          {/* Website */}
          <div className="mb-8">
            <label className="block text-sm font-medium mb-2">Website</label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              placeholder="https://"
              className="w-full h-12 px-4 bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-lg text-base focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 px-6 bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--bg-hover)] rounded-lg font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 h-12 px-6 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
