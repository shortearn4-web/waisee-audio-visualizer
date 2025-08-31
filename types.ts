export type AudioSource = 'mic' | 'file' | null;

export interface Status {
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
}

export type VisualizerThemeName = 'rainbow' | 'ocean' | 'fire' | 'grayscale' | 'aurora' | 'synthwave' | 'forest' | 'ice';

export type ColorConfig = 
    | { type: 'theme'; name: VisualizerThemeName }
    | { type: 'gradient'; colors: [string, string] }
    | { type: 'single'; color: string };

export type VisualizerType = 'bars' | 'bars_reflected' | 'wave' | 'circle' | 'sunburst' | 'waveform_line' | 'flower' | 'ring' | 'spiral' | 'vortex' | 'plexus' | 'tunnel' | 'dynamic_orb';

export type Theme = 'light' | 'dark';

export type AppMode = 'editor' | 'recording';

export type ExportPreset = '16:9' | '9:16' | '1:1' | 'custom';

export interface VisualizerSettings {
    visualizerType: VisualizerType;
    colorConfig: ColorConfig;
    barWidth: number; // Represents "Detail"
    opacity: number;
    glow: number;
    smoothing: number;
    backgroundColor: string;
    backgroundImage?: string;
    // Aspect ratio and dimensions are now part of visualizer settings for live preview
    preset: ExportPreset;
    width: number;
    height: number;
    sourceType: AudioSource; // Added to track audio source for rendering
}

export type TrimRange = { start: number; end: number };

export type ExportFormat = 'webm' | 'mkv';

export type ExportQuality = '1080p' | '720p' | '480p';

export interface ExportSettings {
    format: ExportFormat;
    quality: ExportQuality;
}