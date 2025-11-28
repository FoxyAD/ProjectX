-- Seed Data: Categories & Tags
-- Run: docker compose exec postgres psql -U postgres -d adult_tube_dev -f /scripts/seed-data.sql

-- Clear existing data
DELETE FROM video_categories;
DELETE FROM video_tags;
DELETE FROM categories;
DELETE FROM tags;

-- Seed Categories
INSERT INTO categories (id, name, slug, description, video_count, is_active, created_at, updated_at) VALUES
(gen_random_uuid(), 'Amateur', 'amateur', 'Amateur adult content', 0, true, NOW(), NOW()),
(gen_random_uuid(), 'Professional', 'professional', 'Professional studio productions', 0, true, NOW(), NOW()),
(gen_random_uuid(), 'European', 'european', 'European content', 0, true, NOW(), NOW()),
(gen_random_uuid(), 'Asian', 'asian', 'Asian content', 0, true, NOW(), NOW()),
(gen_random_uuid(), 'Latina', 'latina', 'Latina content', 0, true, NOW(), NOW()),
(gen_random_uuid(), 'Ebony', 'ebony', 'Ebony content', 0, true, NOW(), NOW());

-- Seed Tags
INSERT INTO tags (id, name, slug, video_count, created_at) VALUES
(gen_random_uuid(), 'HD', 'hd', 0, NOW()),
(gen_random_uuid(), '4K', '4k', 0, NOW()),
(gen_random_uuid(), 'Blonde', 'blonde', 0, NOW()),
(gen_random_uuid(), 'Brunette', 'brunette', 0, NOW()),
(gen_random_uuid(), 'Redhead', 'redhead', 0, NOW()),
(gen_random_uuid(), 'Outdoor', 'outdoor', 0, NOW()),
(gen_random_uuid(), 'POV', 'pov', 0, NOW()),
(gen_random_uuid(), 'Compilation', 'compilation', 0, NOW()),
(gen_random_uuid(), 'Solo', 'solo', 0, NOW()),
(gen_random_uuid(), 'Couple', 'couple', 0, NOW());

-- Display results
SELECT COUNT(*) as categories_count FROM categories;
SELECT COUNT(*) as tags_count FROM tags;
