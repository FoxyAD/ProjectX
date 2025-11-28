/**
 * Script to fix HLS URLs for existing videos
 * 
 * Updates incorrect HLS URLs to correct format
 */

import { AppDataSource } from '../infrastructure/database/data-source';
import { VideoOrmEntity } from '../modules/video/infrastructure/persistence/typeorm/entities/video.orm-entity';

async function fixHLSUrls() {
  console.log('🔧 Starting HLS URL fix...\n');
  
  // Initialize database connection
  await AppDataSource.initialize();
  console.log('✅ Database connected\n');
  
  // Get video repository
  const videoRepo = AppDataSource.getRepository(VideoOrmEntity);
  
  // Find all videos with HLS URLs
  const videos = await videoRepo.find({
    where: {
      status: 'ready',
    },
  });
  
  console.log(`Found ${videos.length} videos to check\n`);
  
  let fixed = 0;
  let skipped = 0;
  
  for (const video of videos) {
    console.log(`\nProcessing video: ${video.id}`);
    console.log(`  Title: ${video.title}`);
    console.log(`  Old HLS URL: ${video.hlsUrl}`);
    console.log(`  Old Thumbnail URL: ${video.thumbnailUrl}`);
    
    if (!video.hlsUrl) {
      console.log('  ⚠️  No HLS URL, skipping...');
      skipped++;
      continue;
    }
    
    let needsUpdate = false;
    let newHlsUrl = video.hlsUrl;
    let newThumbnailUrl = video.thumbnailUrl;
    
    // Fix HLS URL if it contains wrong patterns
    if (video.hlsUrl.includes('/files/videos/')) {
      // Pattern: http://localhost:3000/files/videos/./storage/transcoded/...
      // Fix to: http://localhost:3000/storage/storage/transcoded/...
      newHlsUrl = video.hlsUrl.replace('/files/videos/./', '/storage/');
      needsUpdate = true;
    } else if (video.hlsUrl.includes('/storage/videos/')) {
      // Already correct pattern
      console.log('  ✅ HLS URL already correct');
    }
    
    // Fix thumbnail URL
    if (video.thumbnailUrl) {
      if (video.thumbnailUrl.includes('/files/videos/')) {
        newThumbnailUrl = video.thumbnailUrl.replace('/files/videos/./', '/storage/');
        needsUpdate = true;
      } else if (video.thumbnailUrl.includes('/storage/videos/')) {
        // Already correct
      }
    }
    
    if (needsUpdate) {
      video.hlsUrl = newHlsUrl;
      if (newThumbnailUrl) {
        video.thumbnailUrl = newThumbnailUrl;
      }
      await videoRepo.save(video);
      console.log(`  ✅ Updated URLs:`);
      console.log(`     HLS: ${newHlsUrl}`);
      console.log(`     Thumbnail: ${newThumbnailUrl}`);
      fixed++;
    } else {
      console.log('  ⏭️  No changes needed');
      skipped++;
    }
  }
  
  console.log(`\n╔═══════════════════════════════════════════════════════╗`);
  console.log(`║  📊 REZULTATE FIX HLS URLs                            ║`);
  console.log(`╚═══════════════════════════════════════════════════════╝`);
  console.log(`✅ Fixed: ${fixed}`);
  console.log(`⏭️  Skipped: ${skipped}`);
  console.log(`📊 Total: ${videos.length}`);
  
  // Close database connection
  await AppDataSource.destroy();
  console.log('\n✅ Database connection closed');
}

// Run the script
fixHLSUrls()
  .then(() => {
    console.log('\n🎉 Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
