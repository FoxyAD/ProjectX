/**
 * Video Upload Form Component
 * 
 * Admin component for manual video uploads
 * Per CODING_STANDARDS.md structure
 */

'use client';
import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, X, FileVideo, CheckCircle, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';

interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export function VideoUploadForm() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await api.post('/videos/upload', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentage = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress({
              loaded: progressEvent.loaded,
              total: progressEvent.total,
              percentage,
            });
          }
        },
      });
      return response.data;
    },
    onSuccess: () => {
      // Clear form
      setFile(null);
      setTitle('');
      setDescription('');
      setUploadProgress(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // Invalidate videos query
      queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] });
    },
    onError: (error: any) => {
      logger.error('Upload failed', error);
      setUploadProgress(null);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
      if (!validTypes.includes(selectedFile.type)) {
        showToast.error('Invalid file type. Please select a video file (MP4, WebM, OGG, MOV)');
        return;
      }

      // Validate file size (5GB max)
      const maxSize = 5 * 1024 * 1024 * 1024; // 5GB
      if (selectedFile.size > maxSize) {
        showToast.error('File too large. Maximum size is 5GB');
        return;
      }

      setFile(selectedFile);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!file || !title) {
      showToast.error('Please select a file and enter a title');
      return;
    }

    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title);
    formData.append('description', description);

    uploadMutation.mutate(formData);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const isUploading = uploadMutation.isPending;
  const uploadSuccess = uploadMutation.isSuccess;
  const uploadError = uploadMutation.isError;

  return (
    <div className="bg-[var(--bg-secondary)] rounded-xl p-6">
      <h2 className="text-xl font-bold mb-6">Upload Video</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File Upload Area */}
        <div>
          <label className="block text-sm font-medium mb-2">Video File *</label>
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              file
                ? 'border-[var(--accent-primary)] bg-[rgba(34,211,238,0.05)]'
                : 'border-[var(--bg-hover)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-hover)] cursor-pointer'
            }`}
            onClick={() => !file && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/ogg,video/quicktime"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
            
            {file ? (
              <div className="space-y-3">
                <FileVideo className="w-12 h-12 mx-auto text-[var(--accent-primary)]" />
                <div>
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    {formatFileSize(file.size)}
                  </p>
                </div>
                {!isUploading && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-hover)] rounded-lg text-sm hover:bg-[var(--bg-tertiary)] transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Remove
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <Upload className="w-12 h-12 mx-auto text-[var(--text-secondary)]" />
                <div>
                  <p className="font-medium">Click to upload video</p>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    MP4, WebM, OGG, MOV up to 5GB
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Upload Progress */}
        {uploadProgress && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading...</span>
              <span>{uploadProgress.percentage}%</span>
            </div>
            <div className="h-2 bg-[var(--bg-hover)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${uploadProgress.percentage}%` }}
              />
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {formatFileSize(uploadProgress.loaded)} / {formatFileSize(uploadProgress.total)}
            </p>
          </div>
        )}

        {/* Success Message */}
        {uploadSuccess && !isUploading && (
          <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-500">Upload successful!</p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Video is now processing. Transcoding will start automatically.
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {uploadError && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <div>
              <p className="font-medium text-red-500">Upload failed</p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {uploadMutation.error?.message || 'Please try again'}
              </p>
            </div>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter video title"
            maxLength={200}
            disabled={isUploading}
            required
            className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            {title.length}/200 characters
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter video description (optional)"
            rows={4}
            disabled={isUploading}
            className="w-full px-4 py-3 bg-[var(--bg-primary)] border border-[var(--bg-hover)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Submit Button */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={!file || !title || isUploading}
            className="flex-1 px-6 py-3 bg-[var(--accent-primary)] text-white font-medium rounded-lg hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[var(--accent-primary)]"
          >
            {isUploading ? 'Uploading...' : 'Upload Video'}
          </button>
          
          {!isUploading && (file || title || description) && (
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setTitle('');
                setDescription('');
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              className="px-6 py-3 bg-[var(--bg-hover)] rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          * Required fields. Video will be automatically transcoded to HLS format after upload.
        </p>
      </form>
    </div>
  );
}
