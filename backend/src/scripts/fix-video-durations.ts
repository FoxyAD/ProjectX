/**
 * Script to fix video durations
 * 
 * Extracts duration from HLS/video files and updates database
 */

import { AppDataSource } from '../infrastructure/database/data-source';
import { VideoOrmEntity } from '../modules/video/infrastructure/persistence/typeorm/entities/video.orm-entity';
import * as fs from 'fs/promises';
import * as path from 'path';

async function extractDurationFromHLS(hlsUrl: string): Promise<number> {
  // Convert HLS URL to file path
  // Example: http://localhost:3000/storage/videos/storage/transcoded/VIDEO_ID/master.m3u8
  // To: /app/storage/videos/storage/transcoded/VIDEO_ID/master.m3u8
  
  const urlPath = hlsUrl.replace('http://localhost:3000/storage/videos/', '/app/storage/videos/');
  const masterPath = urlPath;
  
  console.log(`Checking master playlist: ${masterPath}`);
  
  // Read master playlist to find quality playlists
  try {
    const content = await fs.readFile(masterPath, 'utf-8');
    const lines = content.split('\n');
    
    // Find first quality playlist (e.g., 720p.m3u8)
    for (const line of lines) {
      if (line.endsWith('.m3u8') && !line.includes('master')) {
        const qualityPlaylist = path.join(path.dirname(masterPath), line.trim());
        console.log(`Found quality playlist: ${qualityPlaylist}`);
        
        // Read quality playlist to get segments and calculate duration
        const playlistContent = await fs.readFile(qualityPlaylist, 'utf-8');
        const playlistLines = playlistContent.split('\n');
        
        let totalDuration = 0;
        for (const plLine of playlistLines) {
          if (plLine.startsWith('#EXTINF:')) {
            const durationStr = plLine.split(':')[1].split(',')[0];
            totalDuration += parseFloat(durationStr);
          }
        }
        
        console.log(`Calculated duration from HLS: ${Math.floor(totalDuration)}s`);
        return Math.floor(totalDuration);
      }
    }
  } catch (error) {
    console.error(`Error reading HLS files: ${error}`);
  }
  
  return 0;
}

async function fixDurations() {
  console.log('🔧 Starting video duration fix...\n');
  
  // Initialize database connection
  await AppDataSource.initialize();
  console.log('✅ Database connected\n');
  
  // Get video repository
  const videoRepo = AppDataSource.getRepository(VideoOrmEntity);
  
  // Find all videos with duration = 0 but status = 'ready'
  const videosToFix = await videoRepo.find({
    where: {
      duration: 0,
      status: 'ready',
    },
  });
  
  console.log(`Found ${videosToFix.length} videos with duration = 0\n`);
  
  let fixed = 0;
  let failed = 0;
  
  for (const video of videosToFix) {
    console.log(`\nProcessing video: ${video.id}`);
    console.log(`  Title: ${video.title}`);
    console.log(`  HLS URL: ${video.hlsUrl}`);
    
    if (!video.hlsUrl) {
      console.log('  ⚠️  No HLS URL, skipping...');
      failed++;
      continue;
    }
    
    try {
      const duration = await extractDurationFromHLS(video.hlsUrl);
      
      if (duration > 0) {
        video.duration = duration;
        await videoRepo.save(video);
        console.log(`  ✅ Updated duration to ${duration}s`);
        fixed++;
      } else {
        console.log(`  ❌ Could not extract duration`);
        failed++;
      }
    } catch (error) {
      console.log(`  ❌ Error: ${(error as Error).message}`);
      failed++;
    }
  }
  
  console.log(`\n╔═══════════════════════════════════════════════════════╗`);
  console.log(`║  📊 REZULTATE FIX DURATION                            ║`);
  console.log(`╚═══════════════════════════════════════════════════════╝`);
  console.log(`✅ Fixed: ${fixed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📊 Total: ${videosToFix.length}`);
  
  // Close database connection
  await AppDataSource.destroy();
  console.log('\n✅ Database connection closed');
}

// Run the script
fixDurations()
  .then(() => {
    console.log('\n🎉 Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
