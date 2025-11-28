/**
 * Watch Page Metadata Generator
 * 
 * Generates dynamic SEO metadata for video watch pages
 * Reference: Next.js generateMetadata convention
 */

import { Metadata } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://velled.com';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

interface VideoData {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  duration: number;
  viewsCount: number;
  creator: string;
}

export async function generateMetadata({ 
  params 
}: { 
  params: { id: string } 
}): Promise<Metadata> {
  try {
    // Fetch video data for SEO
    const response = await fetch(`${API_URL}/videos/${params.id}`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    
    if (!response.ok) {
      return {
        title: 'Video Not Found | Velled',
        description: 'The requested video could not be found.',
      };
    }

    const video: VideoData = await response.json();

    const title = `${video.title} | Velled`;
    const description = video.description?.slice(0, 160) || 
      `Watch ${video.title} on Velled. ${video.viewsCount?.toLocaleString() || 0} views.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${BASE_URL}/watch/${params.id}`,
        siteName: 'Velled',
        images: video.thumbnailUrl ? [
          {
            url: video.thumbnailUrl,
            width: 1280,
            height: 720,
            alt: video.title,
          },
        ] : [],
        type: 'video.other',
        videos: [
          {
            url: `${BASE_URL}/watch/${params.id}`,
            width: 1280,
            height: 720,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: video.thumbnailUrl ? [video.thumbnailUrl] : [],
      },
      other: {
        'og:video:duration': String(video.duration || 0),
        'og:video:release_date': new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error('Failed to generate metadata:', error);
    return {
      title: 'Watch Video | Velled',
      description: 'Watch premium HD videos on Velled.',
    };
  }
}
