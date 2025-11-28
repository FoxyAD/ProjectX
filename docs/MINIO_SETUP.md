# MinIO Storage Setup - Adult Tube Platform

**Date:** November 25, 2025  
**Status:** ✅ ACTIVE (Default Storage Provider)

---

## 📋 OVERVIEW

MinIO e un **S3-compatible object storage** self-hosted pe VPS-ul nostru (`cloud.juicybay.com`).

### Avantaje față de SFTP:
- ⚡ **5-10x mai rapid** (50-100 MB/s vs 10-15 MB/s)
- 💰 **$0 cost extra** (același VPS)
- 🚀 **Multi-part uploads** paralele
- 📦 **S3 API standard** (ușor de migrat la AWS dacă e nevoie)
- 🌐 **CDN-ready** pentru viitor

---

## 🔧 CONFIGURARE

### VPS (cloud.juicybay.com)

**MinIO Service:**
```bash
sudo systemctl status minio
# ✅ Active: running

# Config: /etc/default/minio
# Data: /data/minio
# User: velled
```

**Buckets:**
- `videos` - Video originale și transcodate
- `transcoded` - Video-uri procesate (HLS, etc.)

**Access:**
- API: `http://cloud.juicybay.com:9000`
- Console: `http://cloud.juicybay.com:9001`
- Login: `velled` / `Velled2025SecurePass`

---

### Backend Configuration

**Database (system_settings):**
```sql
storage.provider = 's3'
storage.s3.endpoint = 'http://cloud.juicybay.com:9000'
storage.s3.region = 'us-east-1'
storage.s3.bucket = 'videos'
storage.s3.accessKeyId = 'velled'
storage.s3.secretAccessKey = '***'
```

**Adapter:** `/backend/src/modules/storage/infrastructure/adapters/s3.adapter.ts`

**Flow:**
1. Storage config citit DINAMIC din DB
2. S3Client creat cu endpoint MinIO
3. Upload folosește S3 API (PutObjectCommand)
4. URL public: `http://cloud.juicybay.com:9000/videos/{path}`

---

## 🚀 PERFORMANȚĂ

### Upload Times (388MB video):

| Provider | Time | Throughput |
|----------|------|------------|
| **SFTP (vechi)** | 5-7 min | 10-15 MB/s |
| **MinIO (nou)** | 30-60 sec | **50-100 MB/s** |

**Improvement: -85% upload time! 🎉**

---

## 📊 USAGE

### MinIO Client (mc)

```bash
# List buckets
mc ls local

# List files în bucket
mc ls local/videos

# Upload file
mc cp local-file.mp4 local/videos/test.mp4

# Download file
mc cp local/videos/test.mp4 ./downloaded.mp4

# Delete file
mc rm local/videos/test.mp4

# Bucket stats
mc du local/videos
```

### Web Console

```
http://cloud.juicybay.com:9001
```

Features:
- Browse buckets/files
- Upload/download via UI
- Monitor usage
- Access control
- Lifecycle policies

---

## 🔒 SECURITY

- ✅ Credentials în DB (nu hardcodate)
- ✅ Service rulează cu user dedicat (`velled`)
- ✅ Firewall configurat (ports 9000, 9001)
- ⚠️ HTTP (nu HTTPS) - OK pentru internal network
- 🔜 TODO: Add HTTPS cu Let's Encrypt pentru production

---

## 🛠️ MAINTENANCE

### Check Status

```bash
ssh velled@cloud.juicybay.com -p 2222

# Service status
sudo systemctl status minio

# Logs
sudo journalctl -u minio -f

# Disk usage
df -h /data/minio
```

### Restart MinIO

```bash
sudo systemctl restart minio
```

### Backup

```bash
# Sync MinIO data to backup location
mc mirror local/videos backup-server/videos
```

---

## 📈 MIGRATION PATH

**Dacă vrei să migrezi la AWS S3 / Cloudflare R2:**

1. Update DB settings:
   ```sql
   UPDATE system_settings SET value='https://s3.amazonaws.com' WHERE key='storage.s3.endpoint';
   UPDATE system_settings SET value='your-aws-bucket' WHERE key='storage.s3.bucket';
   -- etc.
   ```

2. Restart backend → GATA! (S3 adapter e același)

3. Migrate data:
   ```bash
   mc mirror local/videos s3/your-aws-bucket
   ```

---

## ⚠️ DEPRECATED

### SFTP Storage

**Status:** REMOVED (November 25, 2025)

**Reason:** 
- Prea lent (5-7 min pentru 388MB)
- CPU overhead mare (SSH encryption)
- Complicat de scalat

**Migration:** Toate video-urile noi merg pe MinIO automat.

---

## 📞 SUPPORT

**Issues:** Check logs
```bash
# Backend
docker compose logs backend -f | grep -E "Storage|S3|MinIO"

# MinIO
ssh cloud.juicybay.com -p 2222
sudo journalctl -u minio -f
```

**MinIO Documentation:** https://min.io/docs/minio/linux/index.html
