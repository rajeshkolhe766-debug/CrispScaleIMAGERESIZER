import { FORMAT_META } from '../data/presets';
import { FitMode, LoadedImage, OutputFormat, ProcessedResult } from '../types/image';

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export function normalizeInputFormat(mime: string, filename: string): OutputFormat {
  const lower = mime.toLowerCase();
  if (lower === 'image/png') return 'image/png';
  if (lower === 'image/webp') return 'image/webp';
  if (lower === 'image/jpeg' || lower === 'image/jpg') return 'image/jpeg';

  const ext = filename.split('.').pop()?.toLowerCase();
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

export function isSupportedImageFile(file: File): boolean {
  if (ACCEPTED_MIME_TYPES.has(file.type.toLowerCase())) {
    return true;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function calculateSavings(originalBytes: number, outputBytes: number): {
  percent: number;
  label: string;
  isSmaller: boolean;
} {
  if (originalBytes <= 0) {
    return { percent: 0, label: '0%', isSmaller: true };
  }
  const diff = originalBytes - outputBytes;
  const pct = Math.round((Math.abs(diff) / originalBytes) * 1000) / 10;
  if (diff >= 0) {
    return { percent: pct, label: `-${pct}% smaller`, isSmaller: true };
  }
  return { percent: pct, label: `+${pct}% larger`, isSmaller: false };
}

export async function loadImageFromFile(file: File): Promise<LoadedImage> {
  if (!isSupportedImageFile(file)) {
    throw new Error('Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new Error('File exceeds 50 MB browser limit. Please choose a smaller image.');
  }

  const previewUrl = URL.createObjectURL(file);

  return new Promise<LoadedImage>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        file,
        name: file.name,
        originalFormat: normalizeInputFormat(file.type, file.name),
        originalWidth: img.naturalWidth,
        originalHeight: img.naturalHeight,
        originalSize: file.size,
        previewUrl,
        element: img,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      reject(new Error('Could not decode this image file. Please try another JPG, PNG, or WEBP.'));
    };
    img.src = previewUrl;
  });
}

export async function loadSampleImage(src: string, filename: string): Promise<LoadedImage> {
  const response = await fetch(src);
  if (!response.ok) {
    throw new Error('Unable to load the sample image.');
  }
  const blob = await response.blob();
  const mime = blob.type || 'image/jpeg';
  const file = new File([blob], filename, { type: mime });
  return loadImageFromFile(file);
}

function drawProgressiveResized(
  source: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  targetWidth: number,
  targetHeight: number,
  fillWhite: boolean
): HTMLCanvasElement {
  let currentCanvas = document.createElement('canvas');
  currentCanvas.width = Math.max(1, Math.round(sw));
  currentCanvas.height = Math.max(1, Math.round(sh));

  const initialCtx = currentCanvas.getContext('2d');
  if (!initialCtx) {
    throw new Error('HTML5 Canvas 2D context is unavailable.');
  }

  if (fillWhite) {
    initialCtx.fillStyle = '#ffffff';
    initialCtx.fillRect(0, 0, currentCanvas.width, currentCanvas.height);
  }
  initialCtx.imageSmoothingEnabled = true;
  initialCtx.imageSmoothingQuality = 'high';
  initialCtx.drawImage(source, sx, sy, sw, sh, 0, 0, currentCanvas.width, currentCanvas.height);

  // Progressive 50% step-down passes preserve fine detail when shrinking significantly
  while (currentCanvas.width * 0.5 > targetWidth && currentCanvas.height * 0.5 > targetHeight) {
    const nextWidth = Math.max(targetWidth, Math.floor(currentCanvas.width * 0.5));
    const nextHeight = Math.max(targetHeight, Math.floor(currentCanvas.height * 0.5));
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextWidth;
    stepCanvas.height = nextHeight;

    const stepCtx = stepCanvas.getContext('2d');
    if (!stepCtx) break;
    if (fillWhite) {
      stepCtx.fillStyle = '#ffffff';
      stepCtx.fillRect(0, 0, nextWidth, nextHeight);
    }
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(currentCanvas, 0, 0, currentCanvas.width, currentCanvas.height, 0, 0, nextWidth, nextHeight);
    currentCanvas = stepCanvas;
  }

  if (currentCanvas.width === targetWidth && currentCanvas.height === targetHeight) {
    return currentCanvas;
  }

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetWidth;
  finalCanvas.height = targetHeight;
  const finalCtx = finalCanvas.getContext('2d');
  if (!finalCtx) {
    throw new Error('HTML5 Canvas 2D context is unavailable.');
  }

  if (fillWhite) {
    finalCtx.fillStyle = '#ffffff';
    finalCtx.fillRect(0, 0, targetWidth, targetHeight);
  }
  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = 'high';
  finalCtx.drawImage(
    currentCanvas,
    0,
    0,
    currentCanvas.width,
    currentCanvas.height,
    0,
    0,
    targetWidth,
    targetHeight
  );

  return finalCanvas;
}

export async function processImageWithCanvas(params: {
  image: LoadedImage;
  targetWidth: number;
  targetHeight: number;
  quality: number; // 10 - 100
  format: OutputFormat;
  fitMode: FitMode;
}): Promise<ProcessedResult> {
  const start = performance.now();
  const safeWidth = Math.min(10000, Math.max(1, Math.round(params.targetWidth)));
  const safeHeight = Math.min(10000, Math.max(1, Math.round(params.targetHeight)));

  const srcW = params.image.originalWidth;
  const srcH = params.image.originalHeight;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (params.fitMode === 'crop') {
    const srcRatio = srcW / srcH;
    const dstRatio = safeWidth / safeHeight;
    if (srcRatio > dstRatio) {
      sw = srcH * dstRatio;
      sx = (srcW - sw) / 2;
    } else if (srcRatio < dstRatio) {
      sh = srcW / dstRatio;
      sy = (srcH - sh) / 2;
    }
  }

  const fillWhite = params.format === 'image/jpeg';
  const canvas = drawProgressiveResized(
    params.image.element,
    sx,
    sy,
    sw,
    sh,
    safeWidth,
    safeHeight,
    fillWhite
  );

  const normalizedQuality = Math.min(1, Math.max(0.1, params.quality / 100));

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (resultBlob) => {
        if (!resultBlob) {
          reject(new Error('Failed to encode output image in this browser.'));
          return;
        }
        resolve(resultBlob);
      },
      params.format,
      params.format === 'image/png' ? undefined : normalizedQuality
    );
  });

  const url = URL.createObjectURL(blob);
  const processingMs = Math.max(1, Math.round(performance.now() - start));

  return {
    blob,
    url,
    width: safeWidth,
    height: safeHeight,
    size: blob.size,
    format: params.format,
    processingMs,
  };
}

export function buildDownloadFilename(
  originalFilename: string,
  width: number,
  height: number,
  format: OutputFormat
): string {
  const base = originalFilename.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-');
  const ext = FORMAT_META[format].ext;
  return `${base || 'image'}-${width}x${height}.${ext}`;
}
