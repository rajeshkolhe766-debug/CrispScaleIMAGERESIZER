import React, { useState } from 'react';
import { ImagePlus, ShieldCheck, Upload } from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/presets';
import { SamplePhoto } from '../types/image';

interface HeroUploadProps {
  isLoading: boolean;
  errorMessage: string | null;
  onFileSelected: (file: File) => void;
  onBrowseClick: () => void;
  onSampleSelect: (sample: SamplePhoto) => void;
}

export const HeroUpload: React.FC<HeroUploadProps> = ({
  isLoading,
  errorMessage,
  onFileSelected,
  onBrowseClick,
  onSampleSelect,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onFileSelected(files[0]);
    }
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/70 to-slate-50 pt-12 pb-16 sm:pt-16 sm:pb-20 dark:border-slate-800/80 dark:from-[#0B111E] dark:via-[#090D16] dark:to-[#090D16]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero Title & Subtitle */}
        <div className="mx-auto max-w-3xl text-center">
          <h1
            className="font-display text-balance font-extrabold tracking-tight text-slate-950 dark:text-white"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', lineHeight: 1.08 }}
          >
            Resize Your Images Online in Seconds
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Resize, compress, and optimize your images without losing quality.
          </p>
        </div>

        {/* Main Drag-and-Drop Upload Surface */}
        <div className="mx-auto mt-10 max-w-4xl">
          <div
            role="button"
            tabIndex={0}
            aria-label="Drop an image here or press Enter to browse files"
            onClick={onBrowseClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onBrowseClick();
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200 sm:px-12 sm:py-16 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
              isDragging
                ? 'border-blue-600 bg-blue-50/70 shadow-lg shadow-blue-600/10 dark:border-blue-500 dark:bg-blue-950/30'
                : 'border-slate-300 bg-white shadow-sm hover:border-blue-500 hover:bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/80 dark:hover:border-blue-500 dark:hover:bg-slate-900'
            }`}
          >
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
                isDragging
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400'
              }`}
            >
              {isLoading ? (
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent dark:border-blue-400" />
              ) : (
                <Upload className="h-7 w-7" />
              )}
            </div>

            <h2 className="font-display mt-5 text-xl font-semibold text-slate-900 dark:text-slate-100">
              {isDragging ? 'Drop your image to open the editor' : 'Drag & drop an image here'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              or paste directly from your clipboard with Ctrl+V / Cmd+V
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onBrowseClick();
                }}
                disabled={isLoading}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 whitespace-nowrap"
              >
                <ImagePlus className="h-4 w-4" />
                <span>{isLoading ? 'Loading Image...' : 'Browse Images'}</span>
              </button>
            </div>

            {/* Unboxed Clean Format & Privacy Metadata Line */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Supported formats: JPG, JPEG, PNG, WEBP</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Max 50 MB</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Processed locally in your browser</span>
              </span>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {errorMessage}
              </div>
            )}
          </div>

          {/* Try Immediately with High-Res Sample Photos */}
          <div className="mt-8">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                No photo handy? Load a sample photograph directly into the resizer:
              </p>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSampleSelect(sample)}
                  className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-all duration-150 hover:border-blue-500 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
                >
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                    {!failedImages[sample.id] ? (
                      <img
                        src={sample.src}
                        alt={sample.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [sample.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-500 dark:from-slate-800 dark:to-slate-700 dark:text-slate-400">
                        <ImagePlus className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                      {sample.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {sample.category} · Try sample
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
