-- Auto-assign categories to existing videos based on title analysis
-- Generated: 2025-11-23

-- Helper: Get category IDs
DO $$
DECLARE
  v_anal_id uuid;
  v_big_ass_id uuid;
  v_hardcore_id uuid;
  v_amateur_id uuid;
  v_milf_id uuid;
  v_creampie_id uuid;
  v_webcam_id uuid;
BEGIN
  -- Get category IDs
  SELECT id INTO v_anal_id FROM categories WHERE slug = 'anal';
  SELECT id INTO v_big_ass_id FROM categories WHERE slug = 'big-ass';
  SELECT id INTO v_hardcore_id FROM categories WHERE slug = 'hardcore';
  SELECT id INTO v_amateur_id FROM categories WHERE slug = 'amateur';
  SELECT id INTO v_milf_id FROM categories WHERE slug = 'milf';
  SELECT id INTO v_creampie_id FROM categories WHERE slug = 'creampie';
  SELECT id INTO v_webcam_id FROM categories WHERE slug = 'webcam';

  -- Video 1: "He Has No Mercy For Her Ass" → Anal, Big Ass, Hardcore
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_anal_id FROM videos WHERE title ILIKE '%No Mercy For Her Ass%'
  ON CONFLICT DO NOTHING;
  
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_big_ass_id FROM videos WHERE title ILIKE '%No Mercy For Her Ass%'
  ON CONFLICT DO NOTHING;
  
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_hardcore_id FROM videos WHERE title ILIKE '%No Mercy For Her Ass%'
  ON CONFLICT DO NOTHING;

  -- Video 2: "Want to keep your job? Fuck your boss's perfect ass" → Anal, Big Ass, Hardcore
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_anal_id FROM videos WHERE title ILIKE '%boss%perfect ass%'
  ON CONFLICT DO NOTHING;
  
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_big_ass_id FROM videos WHERE title ILIKE '%boss%perfect ass%'
  ON CONFLICT DO NOTHING;
  
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_hardcore_id FROM videos WHERE title ILIKE '%boss%perfect ass%'
  ON CONFLICT DO NOTHING;

  -- Video 3: "WIFE'S BFF sneaks in to bed" → Amateur, MILF
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_amateur_id FROM videos WHERE title ILIKE '%WIFE%BFF%'
  ON CONFLICT DO NOTHING;
  
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_milf_id FROM videos WHERE title ILIKE '%WIFE%BFF%'
  ON CONFLICT DO NOTHING;

  -- Video 4: "The interview with the new secretary ended with a huge creampie" → Creampie, Amateur
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_creampie_id FROM videos WHERE title ILIKE '%secretary%creampie%'
  ON CONFLICT DO NOTHING;
  
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_amateur_id FROM videos WHERE title ILIKE '%secretary%creampie%'
  ON CONFLICT DO NOTHING;

  -- Video 5: "Mixcam" → Webcam, Amateur
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_webcam_id FROM videos WHERE title ILIKE 'Mixcam'
  ON CONFLICT DO NOTHING;
  
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_amateur_id FROM videos WHERE title ILIKE 'Mixcam'
  ON CONFLICT DO NOTHING;

  -- Video 6: "Love, sex and your gorgeous woman" → Amateur
  INSERT INTO video_categories ("videoId", "categoryId")
  SELECT id, v_amateur_id FROM videos WHERE title ILIKE '%Love, sex%gorgeous woman%'
  ON CONFLICT DO NOTHING;

END $$;

-- Update category video counts
UPDATE categories SET video_count = (
  SELECT COUNT(*) FROM video_categories WHERE "categoryId" = categories.id
);

-- Verify results
SELECT 
  c.name as category,
  c.video_count,
  COUNT(vc."videoId") as actual_count
FROM categories c
LEFT JOIN video_categories vc ON c.id = vc."categoryId"
GROUP BY c.id, c.name, c.video_count
HAVING COUNT(vc."videoId") > 0
ORDER BY COUNT(vc."videoId") DESC;
