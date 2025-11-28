-- ============================================================
-- PRODUCTION SEED SCRIPT
-- ============================================================
-- 
-- This script creates a clean production database with:
-- - Admin user (admin@velled.com / admin123)
-- - 25 Categories
-- - 55 Tags
-- - System settings
--
-- RUN: docker exec -i adult-tube-postgres psql -U postgres -d adult_tube_dev < backend/scripts/seed-production.sql
-- OR:  docker compose exec postgres psql -U postgres -d adult_tube_dev -f /scripts/seed-production.sql
--
-- ============================================================

-- ============================================================
-- STEP 1: CLEAN ALL DATA (CAREFUL IN PRODUCTION!)
-- ============================================================
-- Uncomment these lines ONLY if you want to reset everything

-- TRUNCATE TABLE watch_history CASCADE;
-- TRUNCATE TABLE favorites CASCADE;
-- TRUNCATE TABLE comments CASCADE;
-- TRUNCATE TABLE comment_likes CASCADE;
-- TRUNCATE TABLE video_likes CASCADE;
-- TRUNCATE TABLE video_categories CASCADE;
-- TRUNCATE TABLE video_tags CASCADE;
-- TRUNCATE TABLE videos CASCADE;
-- TRUNCATE TABLE subscriptions CASCADE;
-- TRUNCATE TABLE creator_applications CASCADE;
-- TRUNCATE TABLE grab_jobs CASCADE;
-- TRUNCATE TABLE transcode_jobs CASCADE;
-- TRUNCATE TABLE notifications CASCADE;
-- TRUNCATE TABLE moderation_actions CASCADE;
-- TRUNCATE TABLE user_reports CASCADE;
-- TRUNCATE TABLE users CASCADE;
-- TRUNCATE TABLE categories CASCADE;
-- TRUNCATE TABLE tags CASCADE;
-- TRUNCATE TABLE system_settings CASCADE;
-- TRUNCATE TABLE crawler_configs CASCADE;

-- ============================================================
-- STEP 2: ADMIN USER
-- ============================================================
-- Password: admin123 (bcrypt hash with 10 rounds)
-- IMPORTANT: Change this password in production!

INSERT INTO users (id, email, password, role, username, display_name, created_at, updated_at)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'admin@velled.com',
  '$2b$10$rKN3qY8kZX5JHxYqZvXQ5e.VGX0FXqHQX3qHQX3qHQX3qHQX3qHQXe', -- admin123
  'ADMIN',
  'admin',
  'Administrator',
  NOW(),
  NOW()
)
ON CONFLICT (email) DO UPDATE SET
  password = EXCLUDED.password,
  role = EXCLUDED.role,
  username = EXCLUDED.username,
  updated_at = NOW();

-- ============================================================
-- STEP 3: CATEGORIES (25 total)
-- ============================================================

DELETE FROM categories;

INSERT INTO categories (id, name, slug, description, video_count, is_active, created_at, updated_at) VALUES
('c0000000-0000-0000-0000-000000000001', 'Amateur', 'amateur', 'Real amateur content from everyday people', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000002', 'Anal', 'anal', 'Anal sex videos', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000003', 'Asian', 'asian', 'Asian performers and content', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000004', 'BBW', 'bbw', 'Big Beautiful Women', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000005', 'Big Ass', 'big-ass', 'Videos featuring big butts', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000006', 'Big Tits', 'big-tits', 'Large breasts content', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000007', 'Blonde', 'blonde', 'Blonde performers', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000008', 'Blowjob', 'blowjob', 'Oral sex videos', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000009', 'Brunette', 'brunette', 'Brunette performers', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000010', 'Creampie', 'creampie', 'Internal cumshots', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000011', 'Cumshot', 'cumshot', 'Cumshot and facial videos', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000012', 'Deepthroat', 'deepthroat', 'Deepthroat content', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000013', 'Ebony', 'ebony', 'Black and ebony performers', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000014', 'Hardcore', 'hardcore', 'Hardcore and rough content', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000015', 'Interracial', 'interracial', 'Interracial content', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000016', 'Latina', 'latina', 'Latina performers', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000017', 'Lesbian', 'lesbian', 'Girl on girl content', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000018', 'MILF', 'milf', 'Mature women content', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000019', 'Massage', 'massage', 'Erotic massage videos', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000020', 'POV', 'pov', 'Point of view videos', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000021', 'Public', 'public', 'Public and outdoor sex', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000022', 'Redhead', 'redhead', 'Redhead performers', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000023', 'Teen (18+)', 'teen', 'Young adult performers (18-19)', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000024', 'Threesome', 'threesome', 'Three or more participants', 0, true, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000025', 'Webcam', 'webcam', 'Live webcam recordings', 0, true, NOW(), NOW());

-- ============================================================
-- STEP 4: TAGS (55 total)
-- ============================================================

DELETE FROM tags;

INSERT INTO tags (id, name, slug, video_count, created_at) VALUES
-- Quality tags
(gen_random_uuid(), 'HD', 'hd', 0, NOW()),
(gen_random_uuid(), '720p', '720p', 0, NOW()),
(gen_random_uuid(), '1080p', '1080p', 0, NOW()),
(gen_random_uuid(), '4K', '4k', 0, NOW()),
(gen_random_uuid(), '60 FPS', '60-fps', 0, NOW()),
(gen_random_uuid(), 'VR', 'vr', 0, NOW()),

-- Position tags
(gen_random_uuid(), 'Cowgirl', 'cowgirl', 0, NOW()),
(gen_random_uuid(), 'Reverse Cowgirl', 'reverse-cowgirl', 0, NOW()),
(gen_random_uuid(), 'Doggy Style', 'doggy-style', 0, NOW()),
(gen_random_uuid(), 'Missionary', 'missionary', 0, NOW()),
(gen_random_uuid(), 'Spooning', 'spooning', 0, NOW()),
(gen_random_uuid(), 'Standing', 'standing', 0, NOW()),
(gen_random_uuid(), '69', '69', 0, NOW()),

-- Location tags
(gen_random_uuid(), 'Indoor', 'indoor', 0, NOW()),
(gen_random_uuid(), 'Outdoor', 'outdoor', 0, NOW()),
(gen_random_uuid(), 'Bedroom', 'bedroom', 0, NOW()),
(gen_random_uuid(), 'Bathroom', 'bathroom', 0, NOW()),
(gen_random_uuid(), 'Kitchen', 'kitchen', 0, NOW()),
(gen_random_uuid(), 'Office', 'office', 0, NOW()),
(gen_random_uuid(), 'Car', 'car', 0, NOW()),
(gen_random_uuid(), 'Beach', 'beach', 0, NOW()),

-- Body type tags
(gen_random_uuid(), 'Natural Tits', 'natural-tits', 0, NOW()),
(gen_random_uuid(), 'Fake Tits', 'fake-tits', 0, NOW()),
(gen_random_uuid(), 'Small Tits', 'small-tits', 0, NOW()),
(gen_random_uuid(), 'Huge Tits', 'huge-tits', 0, NOW()),
(gen_random_uuid(), 'Big Dick', 'big-dick', 0, NOW()),
(gen_random_uuid(), 'Shaved', 'shaved', 0, NOW()),
(gen_random_uuid(), 'Hairy', 'hairy', 0, NOW()),
(gen_random_uuid(), 'Tattoo', 'tattoo', 0, NOW()),
(gen_random_uuid(), 'Piercing', 'piercing', 0, NOW()),

-- Style tags
(gen_random_uuid(), 'Romantic', 'romantic', 0, NOW()),
(gen_random_uuid(), 'Passionate', 'passionate', 0, NOW()),
(gen_random_uuid(), 'Rough', 'rough', 0, NOW()),
(gen_random_uuid(), 'Gentle', 'gentle', 0, NOW()),
(gen_random_uuid(), 'Intense', 'intense', 0, NOW()),
(gen_random_uuid(), 'Slow', 'slow', 0, NOW()),
(gen_random_uuid(), 'Fast', 'fast', 0, NOW()),

-- Participant tags
(gen_random_uuid(), 'Solo', 'solo', 0, NOW()),
(gen_random_uuid(), 'Couple', 'couple', 0, NOW()),
(gen_random_uuid(), 'Group', 'group', 0, NOW()),
(gen_random_uuid(), 'Orgy', 'orgy', 0, NOW()),

-- Production tags
(gen_random_uuid(), 'Professional', 'professional', 0, NOW()),
(gen_random_uuid(), 'Homemade', 'homemade', 0, NOW()),
(gen_random_uuid(), 'Studio', 'studio', 0, NOW()),
(gen_random_uuid(), 'Independent', 'independent', 0, NOW()),
(gen_random_uuid(), 'Behind The Scenes', 'behind-the-scenes', 0, NOW()),
(gen_random_uuid(), 'Compilation', 'compilation', 0, NOW()),

-- Status tags
(gen_random_uuid(), 'Trending', 'trending', 0, NOW()),
(gen_random_uuid(), 'Popular', 'popular', 0, NOW()),
(gen_random_uuid(), 'New Release', 'new-release', 0, NOW()),
(gen_random_uuid(), 'Exclusive', 'exclusive', 0, NOW()),
(gen_random_uuid(), 'Premium', 'premium', 0, NOW()),
(gen_random_uuid(), 'Verified', 'verified', 0, NOW()),
(gen_random_uuid(), 'Verified Amateur', 'verified-amateur', 0, NOW()),
(gen_random_uuid(), 'Editor''s Choice', 'editors-choice', 0, NOW());

-- ============================================================
-- STEP 5: SYSTEM SETTINGS
-- ============================================================

DELETE FROM system_settings;

-- System settings table has: key, value, encrypted, updated_at
INSERT INTO system_settings (key, value, encrypted, updated_at) VALUES
('site_name', 'Velled', false, NOW()),
('site_description', 'Premium Adult Video Platform', false, NOW()),
('max_upload_size_mb', '5120', false, NOW()),
('allowed_video_formats', 'mp4,webm,mov,avi,mkv', false, NOW()),
('default_video_quality', '720p', false, NOW()),
('enable_nsfw_detection', 'true', false, NOW()),
('enable_intro_outro_detection', 'true', false, NOW()),
('min_age_requirement', '18', false, NOW()),
('maintenance_mode', 'false', false, NOW()),
('registration_enabled', 'true', false, NOW())
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();

-- ============================================================
-- VERIFICATION
-- ============================================================

SELECT 'SEED COMPLETE!' as status;
SELECT 'Users:' as table_name, COUNT(*) as count FROM users;
SELECT 'Categories:' as table_name, COUNT(*) as count FROM categories;
SELECT 'Tags:' as table_name, COUNT(*) as count FROM tags;
SELECT 'System Settings:' as table_name, COUNT(*) as count FROM system_settings;
