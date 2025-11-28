-- ============================================================
-- RESET DATABASE SCRIPT
-- ============================================================
-- 
-- WARNING: This script DELETES ALL DATA!
-- Use only for development/testing, NEVER in production!
--
-- RUN: docker exec -i adult-tube-postgres psql -U postgres -d adult_tube_dev < backend/scripts/reset-database.sql
--
-- ============================================================

-- Disable foreign key checks temporarily
SET session_replication_role = 'replica';

-- Delete all data from all tables (order matters for FK constraints)
TRUNCATE TABLE watch_history CASCADE;
TRUNCATE TABLE favorites CASCADE;
TRUNCATE TABLE comment_likes CASCADE;
TRUNCATE TABLE comments CASCADE;
TRUNCATE TABLE video_likes CASCADE;
TRUNCATE TABLE video_categories CASCADE;
TRUNCATE TABLE video_tags CASCADE;
TRUNCATE TABLE videos CASCADE;
TRUNCATE TABLE subscriptions CASCADE;
TRUNCATE TABLE creator_applications CASCADE;
TRUNCATE TABLE grab_jobs CASCADE;
TRUNCATE TABLE transcode_jobs CASCADE;
TRUNCATE TABLE notifications CASCADE;
TRUNCATE TABLE moderation_actions CASCADE;
TRUNCATE TABLE user_reports CASCADE;
TRUNCATE TABLE crawler_configs CASCADE;
TRUNCATE TABLE system_settings CASCADE;
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE categories CASCADE;
TRUNCATE TABLE tags CASCADE;

-- Re-enable foreign key checks
SET session_replication_role = 'origin';

SELECT 'DATABASE RESET COMPLETE!' as status;
SELECT 'All tables are now empty.' as message;
