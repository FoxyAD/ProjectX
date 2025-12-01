/**
 * Re-process all videos with intro/outro trimming
 * 
 * This script will:
 * 1. Find all videos that don't have intro_outro_detected_at set
 * 2. Reset their status to 'processing'
 * 3. Create new transcode jobs for them
 * 
 * Usage: npx ts-node scripts/reprocess-all-videos.ts
 */

import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

async function main() {
  console.log('🔄 Starting video reprocessing...\n');

  // Connect to database
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'adult_tube_dev',
  });

  await dataSource.initialize();
  console.log('✅ Connected to database\n');

  // Find videos without intro/outro detection
  const videos = await dataSource.query(`
    SELECT id, title, duration, hls_url, intro_end, outro_start, intro_outro_detected_at
    FROM videos 
    WHERE status = 'ready' 
    AND (intro_outro_detected_at IS NULL OR intro_end IS NULL)
    ORDER BY "createdAt" DESC
  `);

  console.log(`📹 Found ${videos.length} videos to reprocess:\n`);

  for (const video of videos) {
    console.log(`  - ${video.title.substring(0, 50)}...`);
    console.log(`    ID: ${video.id}`);
    console.log(`    Duration: ${video.duration}s`);
    console.log(`    Intro detected: ${video.intro_end !== null ? 'Yes' : 'No'}`);
    console.log('');
  }

  if (videos.length === 0) {
    console.log('✅ All videos already have intro/outro detection!');
    await dataSource.destroy();
    return;
  }

  // Ask for confirmation
  console.log('\n⚠️  This will reset these videos to "processing" status and re-transcode them.');
  console.log('⚠️  This may take a long time depending on video count and size.');
  console.log('\nTo proceed, run with --confirm flag\n');

  if (!process.argv.includes('--confirm')) {
    await dataSource.destroy();
    return;
  }

  // Reprocess each video
  for (const video of videos) {
    console.log(`\n🔄 Reprocessing: ${video.title.substring(0, 50)}...`);

    try {
      // 1. Reset video status to processing
      await dataSource.query(`
        UPDATE videos 
        SET status = 'processing', 
            intro_end = NULL, 
            outro_start = NULL, 
            intro_outro_detected_at = NULL,
            "updatedAt" = NOW()
        WHERE id = $1
      `, [video.id]);
      console.log('   ✅ Reset status to processing');

      // 2. Find the original source path from grab_jobs or use HLS path
      const grabJob = await dataSource.query(`
        SELECT source_url FROM grab_jobs WHERE video_id = $1 LIMIT 1
      `, [video.id]);

      // 3. Create new transcode job
      const jobId = uuidv4();
      const sourcePath = `originals/${video.id}/original.mp4`; // Fallback path
      const outputDir = `./transcoded/${video.id}`;

      await dataSource.query(`
        INSERT INTO transcode_jobs (id, video_id, source_video_path, output_directory, status, attempts, max_attempts, created_at, updated_at)
        VALUES ($1, $2, $3, $4, 'pending', 0, 3, NOW(), NOW())
      `, [jobId, video.id, sourcePath, outputDir]);
      console.log('   ✅ Created transcode job');

      // Note: The BullMQ queue will pick up the job automatically
      // Or you can manually trigger it

    } catch (error) {
      console.error(`   ❌ Failed: ${(error as Error).message}`);
    }
  }

  console.log('\n✅ Reprocessing initiated!');
  console.log('📋 Videos will be re-transcoded with intro/outro trimming.');
  console.log('⏳ Check backend logs for progress.\n');

  await dataSource.destroy();
}

main().catch(console.error);
