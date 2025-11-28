/**
 * Google Analytics Integration
 * 
 * Track page views and events
 */

// Google Analytics Measurement ID (set in env)
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || '';

// Page view tracking
export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      page_path: url,
    });
  }
};

// Event tracking
interface GtagEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
}

export const event = ({ action, category, label, value }: GtagEvent) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

// Common events
export const trackVideoPlay = (videoId: string, title: string) => {
  event({
    action: 'play',
    category: 'Video',
    label: `${title} (${videoId})`,
  });
};

export const trackVideoComplete = (videoId: string, title: string) => {
  event({
    action: 'complete',
    category: 'Video',
    label: `${title} (${videoId})`,
  });
};

export const trackSearch = (query: string) => {
  event({
    action: 'search',
    category: 'Search',
    label: query,
  });
};

export const trackSignup = () => {
  event({
    action: 'signup',
    category: 'Auth',
    label: 'User Registration',
  });
};

export const trackLogin = () => {
  event({
    action: 'login',
    category: 'Auth',
    label: 'User Login',
  });
};

export const trackUpload = () => {
  event({
    action: 'upload',
    category: 'Video',
    label: 'Video Upload',
  });
};

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag?: (
      command: string,
      targetId: string,
      config?: Record<string, any>
    ) => void;
  }
}
