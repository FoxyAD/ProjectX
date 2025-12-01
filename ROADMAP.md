# Velled Platform Roadmap

## Current Version: v1.0 ✅
**Released:** December 2025

### Features Delivered:
- Video grabber with auto-crawler (Pornhub, xHamster, xVideos)
- HLS transcoding (480p, 720p, 1080p)
- Auto intro/outro detection and trimming
- Auto category detection from video titles
- NSFW detection with TensorFlow
- Duplicate video detection via perceptual hashing
- MinIO storage with Nginx proxy cache
- User authentication (JWT)
- Video likes, comments, favorites, history
- Admin panel with crawler management
- Creator dashboard with analytics

---

## v1.1 - User Engagement
**Timeline:** 2-3 weeks

### Features:
- [ ] **Playlists** - Create, edit, reorder, share playlists
- [ ] **Subscriptions** - Follow creators, personalized feed
- [ ] **Notifications** - Bell icon, new videos from subscribed creators

### Goals:
- Increase user retention
- Build creator-viewer relationships
- Give users reasons to return

---

## v1.2 - Search & Discovery
**Timeline:** 2 weeks

### Features:
- [ ] **Advanced Search** - Filters (duration, date, resolution, category)
- [ ] **Related Videos** - AI-powered recommendations on video page
- [ ] **Trending Algorithm** - Improved (views + recency + engagement score)

### Goals:
- Help users find content faster
- Increase video discovery
- Improve watch time

---

## v1.3 - Security & Stability
**Timeline:** 2 weeks

### Features:
- [ ] **Rate Limiting** - API abuse protection
- [ ] **2FA** - Two-factor authentication (TOTP)
- [ ] **Email System** - Account verification, password reset
- [ ] **Backup Automation** - Scheduled DB + MinIO backups

### Goals:
- Production-grade security
- User account protection
- Data safety and recovery

---

## v1.4 - Monetization Ready
**Timeline:** 3 weeks

### Features:
- [ ] **Premium Accounts** - Data model, subscription tiers
- [ ] **Offline Cache** - PWA cache for mobile (streaming, not download)
- [ ] **Watermark** - On transcoded videos
- [ ] **Analytics Export** - CSV export for creators

### Goals:
- Prepare infrastructure for monetization
- Protect content with watermarks
- Provide value for premium users

---

## v1.5 - Mobile & PWA
**Timeline:** 4 weeks

### Features:
- [ ] **PWA Complete** - Install on home screen
- [ ] **Push Notifications** - New videos, comments, likes
- [ ] **Offline Mode** - Smart cache for watched videos

### Goals:
- Mobile-first experience
- App-like functionality without app store
- Engagement through push notifications

---

## v2.0 - Advertising Platform
**Timeline:** 6-8 weeks

### Features:
- [ ] **Ad Types** - Pre-roll, mid-roll, banner ads
- [ ] **Ad Server Integration** - ExoClick, TrafficJunky, or custom
- [ ] **Ad-Free Premium** - Skip ads for premium users
- [ ] **Revenue Tracking** - Earnings dashboard
- [ ] **Ad Placement Rules** - Frequency capping, skip after X seconds
- [ ] **VAST/VPAID Support** - Industry standard ad formats

### Goals:
- Revenue generation
- Sustainable business model
- Balance user experience with monetization

---

## Future Considerations (v2.x+)
- Live streaming
- Creator monetization (tips, paid content)
- Multi-language support (i18n)
- Native mobile apps (React Native)
- CDN integration for global delivery
- Machine learning for content moderation

---

## Version Naming Convention
- **v1.x** - Core platform features
- **v2.x** - Monetization & advertising
- **v3.x** - Scale & expansion

## Release Philosophy
> "Few features done well, rather than many done poorly"

Each version focuses on a specific theme with 3-5 well-implemented features.
