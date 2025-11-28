'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Upload, Loader2, X, Plus, Image as ImageIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
}

export default function UploadPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [contentRating, setContentRating] = useState('hardcore');
  const [privacy, setPrivacy] = useState('public');
  const [ageRestriction, setAgeRestriction] = useState('18');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories/active');
      return data;
    },
  });

  // Fetch tags
  const { data: tags = [] } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: async () => {
      const { data } = await api.get('/tags');
      return data;
    },
  });

  // Auth check
  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || (user?.role !== 'CREATOR' && user?.role !== 'ADMIN')) {
    return null;
  }

  // Handle thumbnail upload
  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnail(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Toggle category selection
  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Add custom tag
  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase();
      if (!customTags.includes(newTag)) {
        setCustomTags(prev => [...prev, newTag]);
      }
      setTagInput('');
    }
  };

  // Remove custom tag
  const removeCustomTag = (tag: string) => {
    setCustomTags(prev => prev.filter(t => t !== tag));
  };

  // Toggle existing tag selection (for suggestions)
  const toggleTag = (tagName: string) => {
    const lowerTag = tagName.toLowerCase();
    if (customTags.includes(lowerTag)) {
      removeCustomTag(lowerTag);
    } else {
      setCustomTags(prev => [...prev, lowerTag]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;

    setUploading(true);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('video', file);
      formData.append('title', title);
      formData.append('description', description);
      
      // Add optional fields
      if (selectedCategories.length > 0) {
        formData.append('categoryIds', JSON.stringify(selectedCategories));
      }
      // Send custom tags as array of strings
      if (customTags.length > 0) {
        formData.append('tags', JSON.stringify(customTags));
      }
      if (thumbnail) {
        formData.append('thumbnail', thumbnail);
      }
      formData.append('contentRating', contentRating);
      formData.append('privacy', privacy);
      formData.append('ageRestriction', ageRestriction);

      const { data } = await api.post('/videos/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
          setProgress(percentCompleted);
        },
      });

      showToast.success('Video uploaded successfully! Transcoding started.');
      router.push('/creator/my-videos');
    } catch (error: any) {
      showToast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="px-6 py-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Upload Video</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Share your content with the world
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Video File Upload */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Video File *</h2>
          <div className="border-2 border-dashed border-[var(--bg-hover)] rounded-lg p-8 text-center hover:border-[var(--accent-primary)] transition-colors">
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
              id="video-upload"
              required
            />
            <label htmlFor="video-upload" className="cursor-pointer">
              <Upload className="w-12 h-12 mx-auto mb-4 text-[var(--text-muted)]" />
              <p className="text-sm font-medium mb-1">
                {file ? file.name : 'Click to upload video'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                MP4, WebM, MOV up to 5GB
              </p>
            </label>
          </div>
        </div>

        {/* Basic Info */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
              placeholder="Enter video title"
              maxLength={200}
              required
            />
            <p className="text-xs text-[var(--text-muted)] mt-1">{title.length}/200</p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none resize-none"
              rows={4}
              placeholder="Enter video description"
              required
            />
          </div>
        </div>

        {/* Thumbnail */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Thumbnail (Optional)</h2>
          <div className="flex gap-4">
            {thumbnailPreview && (
              <div className="relative w-48 h-27 rounded-lg overflow-hidden border border-[var(--bg-hover)]">
                <img src={thumbnailPreview} alt="Thumbnail preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setThumbnail(null);
                    setThumbnailPreview(null);
                  }}
                  className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            )}
            <div className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={handleThumbnailChange}
                className="hidden"
                id="thumbnail-upload"
              />
              <label
                htmlFor="thumbnail-upload"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] rounded-lg cursor-pointer transition-colors border border-[var(--bg-hover)]"
              >
                <ImageIcon className="w-5 h-5" />
                <span>Upload Thumbnail</span>
              </label>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                JPG, PNG up to 2MB (16:9 aspect ratio recommended)
              </p>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => toggleCategory(category.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
                  selectedCategories.includes(category.id)
                    ? 'bg-[var(--accent-primary)] text-black border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-primary)] border-[var(--bg-hover)] hover:border-[var(--accent-primary)]'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-3">Select categories that describe your video</p>
        </div>

        {/* Tags - Custom Input */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Tags</h2>
          
          {/* Tag Input Field */}
          <div className="mb-4">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleAddTag}
              className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
              placeholder="Type a tag and press Enter to add (e.g., blonde, pov, outdoor)"
            />
            <p className="text-xs text-[var(--text-muted)] mt-2">Create custom tags or click suggestions below</p>
          </div>

          {/* Added Tags */}
          {customTags.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium mb-2">Your Tags ({customTags.length}):</p>
              <div className="flex flex-wrap gap-2">
                {customTags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--accent-primary)] text-black rounded-full text-xs font-medium"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeCustomTag(tag)}
                      className="hover:opacity-70 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tag Suggestions */}
          <div>
            <p className="text-sm font-medium mb-2">Popular Tags (click to add):</p>
            <div className="flex flex-wrap gap-2">
              {tags.slice(0, 20).map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.name)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                    customTags.includes(tag.name.toLowerCase())
                      ? 'bg-[var(--accent-primary)] text-black border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-primary)] border-[var(--bg-hover)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold mb-4">Video Settings</h2>
          
          {/* Content Rating */}
          <div>
            <label className="block text-sm font-medium mb-2">Content Rating *</label>
            <select
              value={contentRating}
              onChange={(e) => setContentRating(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
            >
              <option value="softcore">Softcore</option>
              <option value="hardcore">Hardcore</option>
              <option value="fetish">Fetish</option>
            </select>
          </div>

          {/* Privacy */}
          <div>
            <label className="block text-sm font-medium mb-2">Privacy *</label>
            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
            >
              <option value="public">Public - Anyone can watch</option>
              <option value="unlisted">Unlisted - Only people with the link</option>
              <option value="private">Private - Only you</option>
            </select>
          </div>

          {/* Age Restriction */}
          <div>
            <label className="block text-sm font-medium mb-2">Age Restriction *</label>
            <select
              value={ageRestriction}
              onChange={(e) => setAgeRestriction(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:border-[var(--accent-primary)] outline-none"
            >
              <option value="18">18+ (Standard)</option>
              <option value="21">21+ (Explicit)</option>
            </select>
          </div>
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="bg-[var(--bg-secondary)] border border-[var(--bg-hover)] rounded-xl p-6">
            <div className="flex justify-between text-sm mb-2">
              <span>Uploading...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-[var(--bg-elevated)] rounded-full h-2">
              <div
                className="bg-[var(--accent-primary)] h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading || !file || !title.trim() || !description.trim()}
            className="flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-black rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Uploading... {progress}%
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Upload Video
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => router.push('/creator/my-videos')}
            disabled={uploading}
            className="px-6 py-3 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
