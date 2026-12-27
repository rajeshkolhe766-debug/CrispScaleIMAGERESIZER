import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  Download,
  ImagePlus,
  Lock,
  LogIn,
  MoveHorizontal,
  RotateCcw,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FORMAT_META, SOCIAL_PRESETS } from '../data/presets';
import { SavedPresetDoc } from '../services/firestoreService';
import {
  FitMode,
  LoadedImage,
  OutputFormat,
  PreviewViewMode,
  ProcessedResult,
  ResizeMode,
} from '../types/image';
import {
  buildDownloadFilename,
  calculateSavings,
  formatBytes,
  processImageWithCanvas,
} from '../utils/imageProcessor';

interface ResizerWorkspaceProps {
  image: LoadedImage;
  externalPreset: SavedPresetDoc | null;
  onConsumeExternalPreset: () => void;
  onReplaceImage: () => void;
  onCloseWorkspace: () => void;
}

export const ResizerWorkspace: React.FC<ResizerWorkspaceProps> = ({
  image,
  externalPreset,
  onConsumeExternalPreset,
  onReplaceImage,
  onCloseWorkspace,
}) => {
  const {
    user,
    profile,
    savedPresets,
    signInWithGoogle,
    savePreset,
    removePreset,
    logOptimization,
  } = useAuth();

  const [resizeMode, setResizeMode] = useState<ResizeMode>('pixels');
  const [width, setWidth] = useState<number>(image.originalWidth);
  const [height, setHeight] = useState<number>(image.originalHeight);
  const [percentage, setPercentage] = useState<number>(100);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [fitMode, setFitMode] = useState<FitMode>('stretch');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const [quality, setQuality] = useState<number>(profile?.defaultQuality ?? 85);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>(
    profile?.defaultFormat ?? image.originalFormat
  );
  const [viewMode, setViewMode] = useState<PreviewViewMode>('split');
  const [splitPosition, setSplitPosition] = useState<number>(50);

  const [showSavePresetForm, setShowSavePresetForm] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState('');
  const [savingPreset, setSavingPreset] = useState(false);
  const [presetFeedback, setPresetFeedback] = useState<string | null>(null);

  const [result, setResult] = useState<ProcessedResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processError, setProcessError] = useState<string | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  const latestResultUrlRef = useRef<string | null>(null);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingSliderRef = useRef<boolean>(false);

  const aspectRatio = image.originalWidth / Math.max(1, image.originalHeight);

  // Reset controls cleanly when a new image is loaded
  useEffect(() => {
    setResizeMode('pixels');
    setWidth(image.originalWidth);
    setHeight(image.originalHeight);
    setPercentage(100);
    setLockAspect(true);
    setFitMode('stretch');
    setActivePresetId(null);
    setQuality(profile?.defaultQuality ?? 85);
    setOutputFormat(profile?.defaultFormat ?? image.originalFormat);
    setSplitPosition(50);
    setProcessError(null);
    setDownloadFeedback(null);
  }, [image, profile?.defaultFormat, profile?.defaultQuality]);

  // Apply preset selected from AccountModal
  useEffect(() => {
    if (!externalPreset) return;
    setResizeMode('pixels');
    setActivePresetId(externalPreset.id);
    setLockAspect(false);
    setFitMode(externalPreset.fitMode);
    setWidth(externalPreset.width);
    setHeight(externalPreset.height);
    setOutputFormat(externalPreset.format);
    setQuality(externalPreset.quality);
    setPercentage(
      Math.max(1, Math.round((externalPreset.width / image.originalWidth) * 100))
    );
    onConsumeExternalPreset();
  }, [externalPreset, image.originalWidth, onConsumeExternalPreset]);

  // Process image whenever dimensions, quality, format, or fitMode change
  useEffect(() => {
    let cancelled = false;
    setIsProcessing(true);
    setProcessError(null);

    const timer = window.setTimeout(async () => {
      try {
        const processed = await processImageWithCanvas({
          image,
          targetWidth: width,
          targetHeight: height,
          quality,
          format: outputFormat,
          fitMode,
        });

        if (cancelled) {
          URL.revokeObjectURL(processed.url);
          return;
        }

        if (latestResultUrlRef.current) {
          URL.revokeObjectURL(latestResultUrlRef.current);
        }
        latestResultUrlRef.current = processed.url;
        setResult(processed);
      } catch (err) {
        if (!cancelled) {
          setProcessError(
            err instanceof Error ? err.message : 'Unable to process this image.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsProcessing(false);
        }
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [image, width, height, quality, outputFormat, fitMode]);

  useEffect(() => {
    return () => {
      if (latestResultUrlRef.current) {
        URL.revokeObjectURL(latestResultUrlRef.current);
      }
    };
  }, []);

  const handleWidthChange = (raw: string) => {
    setActivePresetId(null);
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setWidth(1);
      return;
    }
    const clampedW = Math.min(10000, Math.max(1, parsed));
    setWidth(clampedW);
    if (lockAspect) {
      setFitMode('stretch');
      setHeight(Math.max(1, Math.round(clampedW / aspectRatio)));
    }
    setPercentage(Math.max(1, Math.round((clampedW / image.originalWidth) * 100)));
  };

  const handleHeightChange = (raw: string) => {
    setActivePresetId(null);
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setHeight(1);
      return;
    }
    const clampedH = Math.min(10000, Math.max(1, parsed));
    setHeight(clampedH);
    if (lockAspect) {
      setFitMode('stretch');
      setWidth(Math.max(1, Math.round(clampedH * aspectRatio)));
    }
    setPercentage(Math.max(1, Math.round((clampedH / image.originalHeight) * 100)));
  };

  const handlePercentageChange = (nextPct: number) => {
    setActivePresetId(null);
    const clampedPct = Math.min(400, Math.max(1, Math.round(nextPct)));
    setPercentage(clampedPct);
    setLockAspect(true);
    setFitMode('stretch');
    setWidth(Math.max(1, Math.round((image.originalWidth * clampedPct) / 100)));
    setHeight(Math.max(1, Math.round((image.originalHeight * clampedPct) / 100)));
  };

  const handlePresetSelect = (presetId: string, presetW: number, presetH: number) => {
    setResizeMode('pixels');
    setActivePresetId(presetId);
    setLockAspect(false);
    setFitMode('crop');
    setWidth(presetW);
    setHeight(presetH);
    setPercentage(Math.max(1, Math.round((presetW / image.originalWidth) * 100)));
  };

  const handleApplySavedPreset = (preset: SavedPresetDoc) => {
    setResizeMode('pixels');
    setActivePresetId(preset.id);
    setLockAspect(false);
    setFitMode(preset.fitMode);
    setWidth(preset.width);
    setHeight(preset.height);
    setOutputFormat(preset.format);
    setQuality(preset.quality);
    setPercentage(Math.max(1, Math.round((preset.width / image.originalWidth) * 100)));
  };

  const handleSavePresetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetNameInput.trim()) return;
    setSavingPreset(true);
    setPresetFeedback(null);
    try {
      const created = await savePreset({
        name: presetNameInput.trim(),
        width,
        height,
        format: outputFormat,
        quality,
        fitMode,
      });
      setActivePresetId(created.id);
      setPresetNameInput('');
      setShowSavePresetForm(false);
      setPresetFeedback(`Saved "${created.name}"`);
      window.setTimeout(() => setPresetFeedback(null), 3000);
    } catch (err) {
      setProcessError(
        err instanceof Error ? err.message : 'Could not save custom preset.'
      );
    } finally {
      setSavingPreset(false);
    }
  };

  const handleReset = () => {
    setResizeMode('pixels');
    setWidth(image.originalWidth);
    setHeight(image.originalHeight);
    setPercentage(100);
    setLockAspect(true);
    setFitMode('stretch');
    setActivePresetId(null);
    setQuality(profile?.defaultQuality ?? 85);
    setOutputFormat(profile?.defaultFormat ?? image.originalFormat);
    setSplitPosition(50);
    setDownloadFeedback(null);
  };

  const handleDownload = () => {
    if (!result) return;
    const filename = buildDownloadFilename(
      image.name,
      result.width,
      result.height,
      result.format
    );
    const link = document.createElement('a');
    link.href = result.url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadFeedback(`Saved ${filename}`);
    window.setTimeout(() => setDownloadFeedback(null), 3500);

    if (user) {
      void logOptimization({
        filename: image.name,
        originalWidth: image.originalWidth,
        originalHeight: image.originalHeight,
        outputWidth: result.width,
        outputHeight: result.height,
        originalSize: image.originalSize,
        outputSize: result.size,
        outputFormat: result.format,
      }).catch((err) => {
        console.error('Failed to log optimization metadata:', err);
      });
    }
  };

  const updateSplitFromPointer = (clientX: number) => {
    const container = splitContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setSplitPosition(Math.min(100, Math.max(0, ratio)));
  };

  const savings = result
    ? calculateSavings(image.originalSize, result.size)
    : null;

  const isLosslessPng = outputFormat === 'image/png';
  const aspectMismatch =
    Math.abs(width / Math.max(1, height) - aspectRatio) > 0.02;

  return (
    <section
      id="workspace"
      aria-label="Image Resizer Workspace"
      className="border-b border-slate-200/80 bg-slate-50 py-8 sm:py-10 dark:border-slate-800/80 dark:bg-[#090D16]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Workspace Action Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="min-w-0">
            <h1 className="font-display truncate text-xl font-bold text-slate-950 sm:text-2xl dark:text-white">
              {image.name}
            </h1>
            <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Original: {image.originalWidth} × {image.originalHeight} px ·{' '}
              {formatBytes(image.originalSize)} · {FORMAT_META[image.originalFormat].label}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onReplaceImage}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Change Image</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onCloseWorkspace}
              className="inline-flex h-10 items-center rounded-lg px-3 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 whitespace-nowrap dark:text-slate-400 dark:hover:text-white"
            >
              Back to Upload
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Stage: Before & After Preview */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              {/* Preview View Segmented Controls */}
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Preview mode"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
                >
                  {(
                    [
                      ['split', 'Before / After'],
                      ['side-by-side', 'Side by Side'],
                      ['original', 'Original'],
                      ['output', 'Optimized'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={viewMode === mode}
                      onClick={() => setViewMode(mode)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        viewMode === mode
                          ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-950 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {isProcessing && (
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    Rendering preview...
                  </span>
                )}
              </div>

              {/* Stage Canvas */}
              {viewMode === 'split' && (
                <div>
                  <div
                    ref={splitContainerRef}
                    onPointerDown={(e) => {
                      isDraggingSliderRef.current = true;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      updateSplitFromPointer(e.clientX);
                    }}
                    onPointerMove={(e) => {
                      if (!isDraggingSliderRef.current) return;
                      updateSplitFromPointer(e.clientX);
                    }}
                    onPointerUp={(e) => {
                      isDraggingSliderRef.current = false;
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }}
                    className="checkerboard-bg relative flex h-[320px] sm:h-[420px] w-full select-none items-center justify-center overflow-hidden rounded-xl border border-slate-200 cursor-ew-resize touch-none dark:border-slate-800"
                  >
                    {result && (
                      <img
                        src={result.url}
                        alt={`Optimized preview (${result.width} by ${result.height})`}
                        draggable={false}
                        className="max-h-full max-w-full object-contain pointer-events-none"
                      />
                    )}

                    <div
                      className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - splitPosition}% 0 0)` }}
                    >
                      <img
                        src={image.previewUrl}
                        alt={`Original preview (${image.originalWidth} by ${image.originalHeight})`}
                        draggable={false}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(15,23,42,0.45)]"
                      style={{ left: `${splitPosition}%` }}
                    >
                      <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                        <MoveHorizontal className="h-4 w-4" />
                      </div>
                    </div>

                    <div className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-sm tabular-nums">
                      Before · {formatBytes(image.originalSize)}
                    </div>
                    {result && (
                      <div className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-blue-600/90 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-sm tabular-nums">
                        After · {formatBytes(result.size)}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <label
                      htmlFor="split-range"
                      className="text-xs font-medium text-slate-500 whitespace-nowrap dark:text-slate-400"
                    >
                      Comparison split
                    </label>
                    <input
                      id="split-range"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(splitPosition)}
                      onChange={(e) => setSplitPosition(Number(e.target.value))}
                      className="crispscale-slider w-full bg-slate-200 dark:bg-slate-800"
                    />
                  </div>
                </div>
              )}

              {viewMode === 'side-by-side' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <div className="checkerboard-bg flex h-64 sm:h-80 items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-2 dark:border-slate-800">
                      <img
                        src={image.previewUrl}
                        alt="Original"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Original
                      </span>
                      <span className="font-mono tabular-nums">
                        {image.originalWidth}×{image.originalHeight} ·{' '}
                        {formatBytes(image.originalSize)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="checkerboard-bg flex h-64 sm:h-80 items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-2 dark:border-slate-800">
                      {result && (
                        <img
                          src={result.url}
                          alt="Optimized"
                          className="max-h-full max-w-full object-contain"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        Optimized ({FORMAT_META[outputFormat].label})
                      </span>
                      <span className="font-mono tabular-nums">
                        {result
                          ? `${result.width}×${result.height} · ${formatBytes(result.size)}`
                          : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {viewMode === 'original' && (
                <div className="checkerboard-bg flex h-[320px] sm:h-[420px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <img
                    src={image.previewUrl}
                    alt="Original image"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}

              {viewMode === 'output' && (
                <div className="checkerboard-bg flex h-[320px] sm:h-[420px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  {result && (
                    <img
                      src={result.url}
                      alt="Optimized output image"
                      className="max-h-full max-w-full object-contain"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Output Metrics Summary Row */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Output Dimensions
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                  {width} × {height} px
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Original Size
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                  {formatBytes(image.originalSize)}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Compressed Size
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                  {result ? formatBytes(result.size) : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Size Impact
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums">
                  {savings ? (
                    savings.isSmaller ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{savings.label}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{savings.label}</span>
                      </span>
                    )
                  ) : (
                    '—'
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Control Panel */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            {/* 1. Resize Dimensions */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Resize Dimensions
                </h2>
                <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setResizeMode('pixels')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      resizeMode === 'pixels'
                        ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-950 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Pixels
                  </button>
                  <button
                    type="button"
                    onClick={() => setResizeMode('percentage')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      resizeMode === 'percentage'
                        ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-950 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Percentage
                  </button>
                </div>
              </div>

              {resizeMode === 'pixels' ? (
                <div className="mt-4">
                  <div className="flex items-end gap-2.5">
                    <div className="flex-1">
                      <label
                        htmlFor="input-width"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Width (px)
                      </label>
                      <input
                        id="input-width"
                        type="number"
                        min={1}
                        max={10000}
                        value={width}
                        onChange={(e) => handleWidthChange(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm font-medium text-slate-950 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-800"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !lockAspect;
                        setLockAspect(next);
                        if (next) {
                          setFitMode('stretch');
                          setHeight(Math.max(1, Math.round(width / aspectRatio)));
                        }
                      }}
                      aria-pressed={lockAspect}
                      aria-label={lockAspect ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                      title={lockAspect ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        lockAspect
                          ? 'border-blue-600 bg-blue-50 text-blue-600 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-400'
                          : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {lockAspect ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                    </button>

                    <div className="flex-1">
                      <label
                        htmlFor="input-height"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Height (px)
                      </label>
                      <input
                        id="input-height"
                        type="number"
                        min={1}
                        max={10000}
                        value={height}
                        onChange={(e) => handleHeightChange(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm font-medium text-slate-950 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-800"
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {lockAspect ? 'Aspect ratio locked' : 'Freeform dimensions'}
                    </span>
                    {aspectMismatch && (
                      <button
                        type="button"
                        onClick={() =>
                          setFitMode((m) => (m === 'crop' ? 'stretch' : 'crop'))
                        }
                        className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                      >
                        Mode: {fitMode === 'crop' ? 'Center Crop (no distortion)' : 'Stretch to Fit'}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="percentage-slider"
                      className="text-xs font-medium text-slate-600 dark:text-slate-400"
                    >
                      Scale Factor
                    </label>
                    <span className="font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                      {percentage}% ({width} × {height} px)
                    </span>
                  </div>
                  <input
                    id="percentage-slider"
                    type="range"
                    min={10}
                    max={200}
                    step={5}
                    value={Math.min(200, Math.max(10, percentage))}
                    onChange={(e) => handlePercentageChange(Number(e.target.value))}
                    className="crispscale-slider mt-3 w-full bg-slate-200 dark:bg-slate-800"
                  />
                  <div className="mt-3 grid grid-cols-5 gap-1.5">
                    {[25, 50, 75, 100, 150].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handlePercentageChange(pct)}
                        className={`h-8 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                          percentage === pct
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Social Media & Custom Saved Presets */}
            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Social &amp; Display Presets
                </h3>

                {user ? (
                  <button
                    type="button"
                    onClick={() => setShowSavePresetForm((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>Save Current</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign in to save presets</span>
                  </button>
                )}
              </div>

              {showSavePresetForm && user && (
                <form
                  onSubmit={handleSavePresetSubmit}
                  className="mt-2.5 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/50 p-2 dark:border-blue-900/60 dark:bg-blue-950/30"
                >
                  <input
                    type="text"
                    maxLength={60}
                    required
                    value={presetNameInput}
                    onChange={(e) => setPresetNameInput(e.target.value)}
                    placeholder="Preset name (e.g. Blog Cover)"
                    className="h-8 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-950 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={savingPreset || !presetNameInput.trim()}
                    className="h-8 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
                  >
                    {savingPreset ? 'Saving...' : 'Save'}
                  </button>
                </form>
              )}

              {presetFeedback && (
                <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {presetFeedback}
                </p>
              )}

              {/* User's Saved Cloud Presets */}
              {user && savedPresets.length > 0 && (
                <div className="mt-3">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Your Saved Presets
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {savedPresets.map((preset) => {
                      const isActive = activePresetId === preset.id;
                      return (
                        <div
                          key={preset.id}
                          className={`flex items-center justify-between gap-1 rounded-lg border px-2.5 py-1.5 ${
                            isActive
                              ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/50'
                              : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleApplySavedPreset(preset)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="truncate text-[11px] font-semibold text-slate-900 dark:text-white">
                              {preset.name}
                            </div>
                            <div className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                              {preset.width}×{preset.height} · {FORMAT_META[preset.format].label}
                            </div>
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete preset ${preset.name}`}
                            onClick={() => void removePreset(preset.id)}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {SOCIAL_PRESETS.map((preset) => {
                  const isActive = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        handlePresetSelect(preset.id, preset.width, preset.height)
                      }
                      className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/70 text-blue-950 dark:border-blue-500 dark:bg-blue-950/50 dark:text-white'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="w-full truncate text-[11px] font-semibold">
                        {preset.platform}
                      </span>
                      <span className="w-full truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {preset.label}
                      </span>
                      <span className="mt-0.5 font-mono text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                        {preset.width}×{preset.height}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Output Format Converter */}
            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Output Format
              </h3>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(['image/jpeg', 'image/png', 'image/webp'] as OutputFormat[]).map((fmt) => {
                  const meta = FORMAT_META[fmt];
                  const active = outputFormat === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setOutputFormat(fmt)}
                      className={`h-10 rounded-lg border text-sm font-semibold transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {FORMAT_META[outputFormat].note}
              </p>
            </div>

            {/* 4. Compression Quality */}
            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="quality-slider"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Compression Quality
                </label>
                <span className="font-mono text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                  {isLosslessPng ? '100% (Lossless)' : `${quality}%`}
                </span>
              </div>
              <input
                id="quality-slider"
                type="range"
                min={10}
                max={100}
                step={1}
                disabled={isLosslessPng}
                value={isLosslessPng ? 100 : quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="crispscale-slider mt-3 w-full bg-slate-200 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-slate-800"
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Smaller file</span>
                <span>{isLosslessPng ? 'Switch to WEBP or JPG to adjust' : 'Higher fidelity'}</span>
              </div>
            </div>

            {processError && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {processError}
              </div>
            )}

            {/* 5. Download & Reset Actions */}
            <div className="mt-6 flex items-center gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                disabled={!result || isProcessing}
                onClick={handleDownload}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                <span>Download {FORMAT_META[outputFormat].label}</span>
              </button>
            </div>

            {downloadFeedback && (
              <p
                role="status"
                className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{downloadFeedback}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
