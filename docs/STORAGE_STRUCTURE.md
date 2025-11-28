# Storage Structure Documentation

**Last Updated:** November 21, 2025  
**Version:** 1.0

---

## 🎯 OVERVIEW

This document clarifies the **complete storage structure** for the Adult Tube Platform, explaining:
- Physical file paths (Docker container)
- Public URLs (HTTP access)
- Backend configuration
- Frontend access

---

## 📂 PHYSICAL STRUCTURE (Docker Container)

```
/app/storage/                           ← STORAGE_LOCAL_PATH=./storage (relative to /app)
│
├── videos/                             ← Original downloaded videos
│   └── {VIDEO_ID}/
│       └── {filename}.mp4              ← Downloaded by Grabber
│           Example: /app/storage/videos/123e4567-e89b-12d3-a456-426614174000/video.mp4
│
├── storage/                            ← Transcoded HLS files (LEGACY NESTED PATH - TO BE FIXED!)
│   └── transcoded/
│       └── {VIDEO_ID}/
│           ├── master.m3u8
│           ├── thumbnail.jpg
│           ├── 1080p/
│           │   ├── playlist.m3u8
│           │   └── segment_*.ts
│           ├── 720p/
│           ├── 480p/
│           └── 360p/
│
└── uploads/                            ← Direct user uploads (future feature)
```

---

## 🌐 PUBLIC URLs (HTTP Access)

### Backend Configuration

```env
STORAGE_LOCAL_PATH=./storage                          # Physical path (relative to /app)
STORAGE_LOCAL_URL=http://localhost:3000/storage      # Public URL base
```

### Static Assets Serving

**main.ts:**
```typescript
app.useStaticAssets('/app/storage', {
  prefix: '/storage/',
});
```

### URL Mapping

| Physical Path | Public URL |
|--------------|------------|
| `/app/storage/videos/VIDEO_ID/video.mp4` | `http://localhost:3000/storage/videos/VIDEO_ID/video.mp4` |
| `/app/storage/storage/transcoded/VIDEO_ID/master.m3u8` | `http://localhost:3000/storage/storage/transcoded/VIDEO_ID/master.m3u8` ⚠️ |

⚠️ **PROBLEM:** Double "storage" in URL path!

---

## 🔄 CURRENT WORKFLOW

### 1. GRABBER (Download)

```typescript
Input:  https://pornhub.com/view_video.php?viewkey=xxx
↓
Download: /tmp/yt-dlp-download.mp4
↓
Storage Key: videos/{VIDEO_ID}/video.mp4
Upload Path: /app/storage/videos/{VIDEO_ID}/video.mp4
Public URL:  http://localhost:3000/storage/videos/{VIDEO_ID}/video.mp4 ✅
```

### 2. TRANSCODER (HLS)

```typescript
Input Source: videos/{VIDEO_ID}/video.mp4
↓
FFmpeg Temp:  /tmp/./storage/transcoded/{VIDEO_ID}/
↓
Upload Key:   storage/transcoded/{VIDEO_ID}/master.m3u8  ⚠️
Upload Path:  /app/storage/storage/transcoded/{VIDEO_ID}/master.m3u8
Public URL:   http://localhost:3000/storage/storage/transcoded/{VIDEO_ID}/master.m3u8 ❌
```

**ISSUE:** The `storage/` prefix in upload key causes nested path!

---

## ✅ PROPOSED FIX

### Option 1: Remove "storage/" from transcoder keys

**Change in FFmpegService:**
```typescript
// BEFORE:
const masterStoragePath = `storage/transcoded/${videoId}/master.m3u8`;

// AFTER:
const masterStoragePath = `transcoded/${videoId}/master.m3u8`;
```

**Result:**
- Upload Path: `/app/storage/transcoded/{VIDEO_ID}/master.m3u8`
- Public URL: `http://localhost:3000/storage/transcoded/{VIDEO_ID}/master.m3u8` ✅

### Option 2: Change storage structure completely

Move transcoded files to separate top-level directory:
```
/app/storage/
├── originals/{VIDEO_ID}/video.mp4
└── transcoded/{VIDEO_ID}/master.m3u8
```

---

## 🎯 RECOMMENDED STRUCTURE (CLEAN)

```
/app/storage/
│
├── originals/                          ← Downloaded source videos
│   └── {VIDEO_ID}/
│       └── video.mp4
│
├── transcoded/                         ← HLS transcoded videos
│   └── {VIDEO_ID}/
│       ├── master.m3u8
│       ├── thumbnail.jpg
│       ├── 1080p/
│       ├── 720p/
│       ├── 480p/
│       └── 360p/
│
└── uploads/                            ← Direct uploads
    └── {USER_ID}/
        └── {UPLOAD_ID}/
```

**Public URLs:**
- Original: `http://localhost:3000/storage/originals/VIDEO_ID/video.mp4`
- HLS: `http://localhost:3000/storage/transcoded/VIDEO_ID/master.m3u8`
- Upload: `http://localhost:3000/storage/uploads/USER_ID/UPLOAD_ID/file.mp4`

---

## 🔧 IMPLEMENTATION PLAN

1. **Update FFmpegService** - Remove "storage/" prefix from keys
2. **Update VideoExtractorService** - Change "videos/" to "originals/"
3. **Run migration** - Move existing files to new structure
4. **Update Video entities** - Update hlsUrl and publicUrl fields
5. **Test end-to-end** - Verify all URLs work

---

## 📝 NOTES

- **Development:** Uses local filesystem (`./storage`)
- **Production:** Can switch to S3/SFTP/BunnyCDN via `STORAGE_DEFAULT` env var
- **Docker volumes:** Mount `/app/storage` for data persistence
- **CORS:** Configured in main.ts for cross-origin HLS streaming

---

## 🚨 CURRENT STATUS

**Status:** ✅ FIXED - All storage paths corrected (Nov 21, 2025 23:05)  
**Priority:** ✅ RESOLVED  
**Action Taken:** Implemented Option 1 - Removed "storage/" prefix from all upload keys

---

## ✅ CHANGES MADE

### 1. FFmpegService (transcoder/application/services/ffmpeg.service.ts)
```typescript
// BEFORE:
const masterStoragePath = `storage/transcoded/${videoId}/master.m3u8`;  ❌
const storagePath = `storage/transcoded/${videoId}/${quality.value}/${file}`;  ❌
const thumbnailStoragePath = `storage/transcoded/${videoId}/thumbnail.jpg`;  ❌

// AFTER:
const masterStoragePath = `transcoded/${videoId}/master.m3u8`;  ✅
const storagePath = `transcoded/${videoId}/${quality.value}/${file}`;  ✅
const thumbnailStoragePath = `transcoded/${videoId}/thumbnail.jpg`;  ✅
```

### 2. VideoExtractorService (grabber/application/services/video-extractor.service.ts)
```typescript
// BEFORE:
const storagePath = this.storageService.generateVideoPath(jobId, fileName);
// Result: videos/{videoId}/{filename}  ❌

// AFTER:
const storagePath = `originals/${jobId}/${fileName}`;  ✅
```

### 3. GrabberProcessor (grabber/infrastructure/processors/grabber.processor.ts)
```typescript
// BEFORE:
const outputDir = `./storage/transcoded/${video.id.value}`;  ❌

// AFTER:
const outputDir = `./transcoded/${video.id.value}`;  ✅
```

---

## 🎯 NEW CLEAN STRUCTURE

```
/app/storage/
│
├── originals/                          ← Source videos from Grabber
│   └── {VIDEO_ID}/
│       └── video.mp4
│       Physical: /app/storage/originals/VIDEO_ID/video.mp4
│       URL: http://localhost:3000/storage/originals/VIDEO_ID/video.mp4 ✅
│
└── transcoded/                         ← HLS transcoded videos
    └── {VIDEO_ID}/
        ├── master.m3u8
        ├── thumbnail.jpg
        ├── 1080p/
        ├── 720p/
        ├── 480p/
        └── 360p/
        Physical: /app/storage/transcoded/VIDEO_ID/master.m3u8
        URL: http://localhost:3000/storage/transcoded/VIDEO_ID/master.m3u8 ✅
```

**NO MORE DOUBLE "storage/" PATH!** 🎉
