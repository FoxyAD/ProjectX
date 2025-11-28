# PRODUCTION ARCHITECTURE - SEPARARE COMPLETĂ FRONTEND/BACKEND

## 🎯 OVERVIEW

```
┌─────────────────────────────────────────────────────────────────┐
│                     PRODUCTION SETUP                            │
└─────────────────────────────────────────────────────────────────┘

Frontend Server:                Backend Server:
frontend.yoursite.com          api.yoursite.com
(Vercel/Netlify/VPS)          (VPS/AWS/DigitalOcean)
     │                              │
     │ API Calls                    │ Process Videos
     │ (JSON only)                  │ Upload to CDN
     │                              │
     └────────────►API◄─────────────┘
                   │
                   ▼
            ┌─────────────┐
            │   CDN/S3    │
            │  Storage    │
            └─────────────┘
                   │
                   │ Stream Videos
                   ▼
            Video Players in
            Frontend (Direct)
```

---

## 📁 STORAGE ADAPTERS (TO IMPLEMENT)

### **Local Adapter (Current - DEV ONLY):**
```typescript
// backend/src/modules/storage/adapters/local-file.adapter.ts
class LocalFileAdapter {
  async upload(file: Buffer, path: string): Promise<string> {
    // Saves to /app/storage/
    // Returns: http://localhost:3000/storage/path
  }
}
```

### **S3 Adapter (PRODUCTION):**
```typescript
// backend/src/modules/storage/adapters/s3-file.adapter.ts
class S3FileAdapter {
  async upload(file: Buffer, path: string): Promise<string> {
    // Uploads to AWS S3
    // Returns: https://bucket.s3.amazonaws.com/path
    // OR: https://cdn.yoursite.com/path (with CloudFront)
  }
}
```

### **Cloudflare R2 Adapter (CHEAPER ALTERNATIVE):**
```typescript
// backend/src/modules/storage/adapters/r2-file.adapter.ts
class CloudflareR2Adapter {
  async upload(file: Buffer, path: string): Promise<string> {
    // Uploads to Cloudflare R2 (S3 compatible, NO egress fees)
    // Returns: https://r2-domain/path
  }
}
```

---

## 🔧 CONFIGURATION

### **Environment Variables:**

```env
# Development
STORAGE_ADAPTER=local
STORAGE_LOCAL_PATH=./storage
STORAGE_LOCAL_URL=http://localhost:3000/storage

# Production
STORAGE_ADAPTER=s3  # or r2, or cloudflare
AWS_S3_BUCKET=your-video-bucket
AWS_S3_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
CDN_URL=https://cdn.yoursite.com
```

---

## 🚀 DEPLOYMENT STEPS

### **1. Frontend Deployment (Vercel/Netlify):**
```bash
# Deploy to Vercel
cd frontend
vercel deploy --prod

# Environment variables in Vercel:
NEXT_PUBLIC_API_URL=https://api.yoursite.com
```

### **2. Backend Deployment (VPS/AWS):**
```bash
# Deploy to VPS
ssh user@api.yoursite.com
cd /var/www/backend
git pull
docker compose up -d --build

# Environment variables:
STORAGE_ADAPTER=s3
AWS_S3_BUCKET=your-videos
CDN_URL=https://cdn.yoursite.com
```

### **3. S3/CDN Setup:**
```bash
# Create S3 bucket
aws s3 mb s3://your-videos

# Enable public read for videos
aws s3api put-bucket-policy --bucket your-videos --policy file://policy.json

# Setup CloudFront CDN
aws cloudfront create-distribution --origin-domain-name your-videos.s3.amazonaws.com
```

---

## 📊 REQUEST FLOW IN PRODUCTION

### **Upload Flow:**
```
1. User uploads video in frontend
   POST frontend.yoursite.com/upload

2. Frontend sends to backend
   POST api.yoursite.com/api/v1/videos/upload
   (multipart/form-data)

3. Backend:
   - Saves file temporarily in /tmp/
   - Transcodes to HLS (4 qualities)
   - Uploads HLS files to S3
   - Returns video ID + status

4. Database stores:
   hlsUrl: "https://cdn.yoursite.com/videos/{id}/master.m3u8"

5. Cleanup:
   - Delete /tmp/ files
   - Only S3 files remain
```

### **Watch Flow:**
```
1. User opens video page
   GET frontend.yoursite.com/watch/123

2. Frontend fetches metadata
   GET api.yoursite.com/api/v1/videos/123
   Response: { hlsUrl: "https://cdn.yoursite.com/..." }

3. Frontend loads video DIRECT from CDN
   ShakaPlayer.load("https://cdn.yoursite.com/videos/123/master.m3u8")
   
4. Video streams from CDN
   NO backend involvement!
   CDN handles ALL video traffic
```

---

## 💰 COST OPTIMIZATION

### **Option 1: AWS S3 + CloudFront**
```
Storage: $0.023/GB/month
Transfer: $0.085/GB (first 10TB)
CloudFront: $0.085/GB

For 1TB storage + 10TB transfer:
~$900/month
```

### **Option 2: Cloudflare R2 (RECOMMENDED)**
```
Storage: $0.015/GB/month
Transfer: FREE (no egress fees!)

For 1TB storage + unlimited transfer:
~$15/month 🎉
```

### **Option 3: Bunny CDN**
```
Storage: $0.01/GB/month
Transfer: $0.01-0.03/GB
CDN: Global edge locations

For 1TB storage + 10TB transfer:
~$150/month
```

---

## 🔒 SECURITY

### **1. Backend API Authentication:**
```typescript
// All upload endpoints require JWT
@UseGuards(JwtAuthGuard)
@Post('videos/upload')
uploadVideo(@CurrentUser() user: User, @UploadedFile() file: File) {
  // Only authenticated users can upload
}
```

### **2. S3 Bucket Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-videos/*"
    }
  ]
}
```

### **3. Signed URLs (Optional for private videos):**
```typescript
// Generate temporary signed URL
const signedUrl = await s3Adapter.getSignedUrl(videoPath, {
  expiresIn: 3600 // 1 hour
});
```

---

## 📈 SCALING

### **1. Multiple Backend Instances:**
```
Load Balancer (Nginx/HAProxy)
     │
     ├──► Backend Instance 1
     ├──► Backend Instance 2
     └──► Backend Instance 3
     
All use same S3 storage
All use same Redis queue
```

### **2. Separate Transcoding Workers:**
```
Backend API (lightweight)
     │
     │ Add job to queue
     ▼
Redis Queue (BullMQ)
     │
     ├──► Transcoder Worker 1 (powerful GPU)
     ├──► Transcoder Worker 2
     └──► Transcoder Worker 3
     
Workers upload to S3 when done
```

---

## ✅ BENEFITS OF THIS ARCHITECTURE

1. **Separation of Concerns:**
   - Frontend: UI/UX only
   - Backend: Business logic + API
   - CDN: Video delivery

2. **Performance:**
   - Videos served from CDN (fast, global)
   - Backend free to handle API requests
   - No bandwidth issues on backend

3. **Scalability:**
   - CDN handles unlimited video traffic
   - Backend scales independently
   - Add transcoding workers as needed

4. **Cost Efficiency:**
   - CDN optimized for video delivery
   - Backend server can be smaller
   - Pay only for storage + actual usage

5. **Reliability:**
   - CDN has 99.99% uptime
   - Multiple edge locations
   - Automatic failover

---

## 🚨 CURRENT ISSUES TO FIX

1. **❌ Backend serves static files:**
   - Change: Remove static file serving
   - Add: S3 upload after transcode

2. **❌ Storage in backend directory:**
   - Change: Use /tmp for temporary processing
   - Upload to S3 immediately after transcode

3. **❌ HLS URLs point to backend:**
   - Change: Store CDN URLs in database
   - Example: https://cdn.site.com/... not http://localhost:3000/...

---

## 📝 IMPLEMENTATION CHECKLIST

- [ ] Create S3FileAdapter class
- [ ] Add AWS SDK to backend dependencies
- [ ] Update FFmpegService to upload to S3 after transcode
- [ ] Update storage service to use adapter pattern
- [ ] Configure environment variables for S3
- [ ] Test upload → transcode → S3 flow
- [ ] Update frontend to use CDN URLs
- [ ] Remove static file serving from backend
- [ ] Test production deployment
- [ ] Setup CloudFront/CDN in front of S3
- [ ] Monitor costs and performance

---

**ACEASTĂ ARHITECTURĂ ESTE STANDARD PENTRU VIDEO PLATFORMS!**
**YouTube, Vimeo, TikTok - TOATE folosesc această separare!**
