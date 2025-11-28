-- Adult Tube Tags Seed
-- Common tags for filtering and discovery
-- Generated: 2025-11-23

-- Insert tags
INSERT INTO tags (id, name, slug, created_at) VALUES
  -- Quality & Format
  (gen_random_uuid(), 'HD', 'hd', NOW()),
  (gen_random_uuid(), '4K', '4k', NOW()),
  (gen_random_uuid(), '1080p', '1080p', NOW()),
  (gen_random_uuid(), '720p', '720p', NOW()),
  (gen_random_uuid(), 'VR', 'vr', NOW()),
  (gen_random_uuid(), '60 FPS', '60-fps', NOW()),
  
  -- Physical Attributes
  (gen_random_uuid(), 'Big Dick', 'big-dick', NOW()),
  (gen_random_uuid(), 'Small Tits', 'small-tits', NOW()),
  (gen_random_uuid(), 'Huge Tits', 'huge-tits', NOW()),
  (gen_random_uuid(), 'Natural Tits', 'natural-tits', NOW()),
  (gen_random_uuid(), 'Fake Tits', 'fake-tits', NOW()),
  (gen_random_uuid(), 'Hairy', 'hairy', NOW()),
  (gen_random_uuid(), 'Shaved', 'shaved', NOW()),
  (gen_random_uuid(), 'Tattoo', 'tattoo', NOW()),
  (gen_random_uuid(), 'Piercing', 'piercing', NOW()),
  
  -- Style & Intensity
  (gen_random_uuid(), 'Rough', 'rough', NOW()),
  (gen_random_uuid(), 'Gentle', 'gentle', NOW()),
  (gen_random_uuid(), 'Passionate', 'passionate', NOW()),
  (gen_random_uuid(), 'Romantic', 'romantic', NOW()),
  (gen_random_uuid(), 'Intense', 'intense', NOW()),
  (gen_random_uuid(), 'Slow', 'slow', NOW()),
  (gen_random_uuid(), 'Fast', 'fast', NOW()),
  
  -- Location
  (gen_random_uuid(), 'Outdoor', 'outdoor', NOW()),
  (gen_random_uuid(), 'Indoor', 'indoor', NOW()),
  (gen_random_uuid(), 'Bedroom', 'bedroom', NOW()),
  (gen_random_uuid(), 'Bathroom', 'bathroom', NOW()),
  (gen_random_uuid(), 'Kitchen', 'kitchen', NOW()),
  (gen_random_uuid(), 'Office', 'office', NOW()),
  (gen_random_uuid(), 'Car', 'car', NOW()),
  (gen_random_uuid(), 'Beach', 'beach', NOW()),
  
  -- Production Type
  (gen_random_uuid(), 'Professional', 'professional', NOW()),
  (gen_random_uuid(), 'Homemade', 'homemade', NOW()),
  (gen_random_uuid(), 'Verified Amateur', 'verified-amateur', NOW()),
  (gen_random_uuid(), 'Studio', 'studio', NOW()),
  (gen_random_uuid(), 'Independent', 'independent', NOW()),
  
  -- Acts & Positions
  (gen_random_uuid(), 'Missionary', 'missionary', NOW()),
  (gen_random_uuid(), 'Doggy Style', 'doggy-style', NOW()),
  (gen_random_uuid(), 'Cowgirl', 'cowgirl', NOW()),
  (gen_random_uuid(), 'Reverse Cowgirl', 'reverse-cowgirl', NOW()),
  (gen_random_uuid(), '69', '69', NOW()),
  (gen_random_uuid(), 'Standing', 'standing', NOW()),
  (gen_random_uuid(), 'Spooning', 'spooning', NOW()),
  
  -- Special Features
  (gen_random_uuid(), 'Verified', 'verified', NOW()),
  (gen_random_uuid(), 'Exclusive', 'exclusive', NOW()),
  (gen_random_uuid(), 'Premium', 'premium', NOW()),
  (gen_random_uuid(), 'New Release', 'new-release', NOW()),
  (gen_random_uuid(), 'Trending', 'trending', NOW()),
  (gen_random_uuid(), 'Popular', 'popular', NOW()),
  (gen_random_uuid(), 'Editor''s Choice', 'editors-choice', NOW()),
  
  -- Misc
  (gen_random_uuid(), 'Solo', 'solo', NOW()),
  (gen_random_uuid(), 'Couple', 'couple', NOW()),
  (gen_random_uuid(), 'Group', 'group', NOW()),
  (gen_random_uuid(), 'Orgy', 'orgy', NOW()),
  (gen_random_uuid(), 'Compilation', 'compilation', NOW()),
  (gen_random_uuid(), 'Behind The Scenes', 'behind-the-scenes', NOW())
ON CONFLICT (slug) DO NOTHING;
