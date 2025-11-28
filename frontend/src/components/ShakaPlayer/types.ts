/**
 * Shaka Player Types
 * Design specs: /docs/design/02-WATCH-PAGE.md lines 73-114
 */

export interface ShakaPlayerProps {
  src: string;
  poster?: string;
  autoplay?: boolean;
  onReady?: () => void;
  onError?: (error: any) => void;
}

export interface ShakaPlayerConfig {
  streaming: {
    bufferingGoal: number;
    rebufferingGoal: number;
    alwaysStreamText: boolean;
  };
  abr: {
    enabled: boolean;
    switchInterval?: number;
    bandwidthUpgradeTarget?: number;
    bandwidthDowngradeTarget?: number;
    defaultBandwidthEstimate?: number;
  };
}

export interface ShakaUIConfig {
  controlPanelElements: string[];
  overflowMenuButtons: string[];
  addSeekBar: boolean;
  addBigPlayButton: boolean;
  seekBarColors?: {
    base: string;
    buffered: string;
    played: string;
  };
  [key: string]: any; // Allow additional Shaka UI config properties
}
