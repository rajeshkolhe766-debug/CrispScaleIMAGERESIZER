export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export type ResizeMode = 'pixels' | 'percentage';

export type FitMode = 'stretch' | 'crop';

export type PreviewViewMode = 'split' | 'side-by-side' | 'original' | 'output';

export type PageRoute = 'home' | 'about' | 'contact' | 'admin';

export interface SocialPreset {
  id: string;
  platform: string;
  label: string;
  width: number;
  height: number;
}

export interface SamplePhoto {
  id: string;
  title: string;
  category: string;
  src: string;
  filename: string;
}

export interface LoadedImage {
  file: File;
  name: string;
  originalFormat: OutputFormat;
  originalWidth: number;
  originalHeight: number;
  originalSize: number;
  previewUrl: string;
  element: HTMLImageElement;
}

export interface ProcessedResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  size: number;
  format: OutputFormat;
  processingMs: number;
}
