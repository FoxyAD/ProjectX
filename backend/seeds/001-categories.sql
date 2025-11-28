-- Adult Tube Categories Seed
-- Standard adult content categories
-- Generated: 2025-11-23

-- Insert categories
INSERT INTO categories (id, name, slug, description, is_active, created_at, updated_at) VALUES
  (gen_random_uuid(), 'Amateur', 'amateur', 'Real amateur content from everyday people', true, NOW(), NOW()),
  (gen_random_uuid(), 'Anal', 'anal', 'Anal sex videos', true, NOW(), NOW()),
  (gen_random_uuid(), 'Asian', 'asian', 'Asian performers and content', true, NOW(), NOW()),
  (gen_random_uuid(), 'BBW', 'bbw', 'Big Beautiful Women', true, NOW(), NOW()),
  (gen_random_uuid(), 'Big Ass', 'big-ass', 'Videos featuring big butts', true, NOW(), NOW()),
  (gen_random_uuid(), 'Big Tits', 'big-tits', 'Large breasts content', true, NOW(), NOW()),
  (gen_random_uuid(), 'Blonde', 'blonde', 'Blonde performers', true, NOW(), NOW()),
  (gen_random_uuid(), 'Blowjob', 'blowjob', 'Oral sex videos', true, NOW(), NOW()),
  (gen_random_uuid(), 'Brunette', 'brunette', 'Brunette performers', true, NOW(), NOW()),
  (gen_random_uuid(), 'Creampie', 'creampie', 'Internal cumshots', true, NOW(), NOW()),
  (gen_random_uuid(), 'Cumshot', 'cumshot', 'Cumshot and facial videos', true, NOW(), NOW()),
  (gen_random_uuid(), 'Deepthroat', 'deepthroat', 'Deepthroat content', true, NOW(), NOW()),
  (gen_random_uuid(), 'Ebony', 'ebony', 'Black and ebony performers', true, NOW(), NOW()),
  (gen_random_uuid(), 'Hardcore', 'hardcore', 'Hardcore and rough content', true, NOW(), NOW()),
  (gen_random_uuid(), 'Latina', 'latina', 'Latina performers', true, NOW(), NOW()),
  (gen_random_uuid(), 'Lesbian', 'lesbian', 'Girl on girl content', true, NOW(), NOW()),
  (gen_random_uuid(), 'MILF', 'milf', 'Mature women content', true, NOW(), NOW()),
  (gen_random_uuid(), 'POV', 'pov', 'Point of view videos', true, NOW(), NOW()),
  (gen_random_uuid(), 'Public', 'public', 'Public and outdoor sex', true, NOW(), NOW()),
  (gen_random_uuid(), 'Redhead', 'redhead', 'Redhead performers', true, NOW(), NOW()),
  (gen_random_uuid(), 'Teen (18+)', 'teen', 'Young adult performers (18-19)', true, NOW(), NOW()),
  (gen_random_uuid(), 'Threesome', 'threesome', 'Three or more participants', true, NOW(), NOW()),
  (gen_random_uuid(), 'Webcam', 'webcam', 'Live webcam recordings', true, NOW(), NOW()),
  (gen_random_uuid(), 'Interracial', 'interracial', 'Interracial content', true, NOW(), NOW()),
  (gen_random_uuid(), 'Massage', 'massage', 'Erotic massage videos', true, NOW(), NOW())
ON CONFLICT (slug) DO NOTHING;
