import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  EyeOff,
  FileCheck2,
  HardDriveDownload,
  Lock,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { FAQ_ITEMS } from '../data/presets';

interface LandingSectionsProps {
  onTriggerUpload: () => void;
}

export const LandingSections: React.FC<LandingSectionsProps> = ({
  onTriggerUpload,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <>
      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-b border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0B111E]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              How CrispScale Works
            </h2>
            <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300">
              Three direct steps from raw high-resolution file to web-ready asset—entirely inside your browser tab.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="font-mono text-xs font-medium text-blue-600 tabular-nums dark:text-blue-400">
                01
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-slate-950 dark:text-white">
                Drop, Paste, or Browse
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Drag a JPG, JPEG, PNG, or WEBP file into the upload zone, paste from your clipboard, or load a sample photo to inspect exact dimensions and byte size immediately.
              </p>
            </div>

            <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="font-mono text-xs font-medium text-blue-600 tabular-nums dark:text-blue-400">
                02
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-slate-950 dark:text-white">
                Resize, Crop &amp; Compress
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Set exact pixel widths, scale by percentage, or pick a social preset. Fine-tune output quality while inspecting visual clarity with the interactive Before / After slider.
              </p>
            </div>

            <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="font-mono text-xs font-medium text-blue-600 tabular-nums dark:text-blue-400">
                03
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-slate-950 dark:text-white">
                Convert &amp; Download
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Export as JPG, transparent PNG, or lightweight WEBP with one click. Files are encoded on your device and saved directly with formatted dimensions in the filename.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Asymmetric Bento Grid */}
      <section
        id="features"
        className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#090D16]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                Built for Precision, Speed, and Clean Output
              </h2>
              <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300">
                Every control maps directly to real HTML5 Canvas processing—no bloat, no queues, and no quality guesswork.
              </p>
            </div>
            <button
              type="button"
              onClick={onTriggerUpload}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
            >
              <span>Open Image Editor</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-6">
            {/* Wide Marquee Feature */}
            <article className="md:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-slate-900">
              <Sliders className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-display mt-4 text-lg font-bold text-slate-950 dark:text-white">
                Multi-Pass Progressive Downscaling
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Standard single-step browser resizing blurs fine typography and sharp architectural edges when scaling below 50%. CrispScale halves images progressively with high-quality bicubic smoothing so thumbnails, product shots, and portraits stay razor-sharp.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                <span>Pixels &amp; Percentage Modes</span>
                <span aria-hidden="true">·</span>
                <span>Aspect Ratio Lock</span>
                <span aria-hidden="true">·</span>
                <span>Up to 10,000 × 10,000 px</span>
              </div>
            </article>

            {/* Narrow Feature */}
            <article className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-slate-900">
              <FileCheck2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-display mt-4 text-lg font-bold text-slate-950 dark:text-white">
                Instant Format Converter
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Switch between JPG, PNG, and WEBP effortlessly. Converting PNG to JPG automatically fills transparent regions with crisp white instead of black artifacts.
              </p>
            </article>

            {/* Half Feature */}
            <article className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-slate-900">
              <HardDriveDownload className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-display mt-4 text-lg font-bold text-slate-950 dark:text-white">
                Real-Time Compression &amp; Byte Savings
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Adjust compression quality from 10% to 100% and watch the exact compressed byte size and percentage savings update immediately—paired with an interactive Before / After split slider to verify visual fidelity before downloading.
              </p>
            </article>

            {/* Half Feature */}
            <article className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-slate-900">
              <Lock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-display mt-4 text-lg font-bold text-slate-950 dark:text-white">
                Social Media Presets with Smart Center Crop
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Apply exact pixel targets for Instagram posts and stories, YouTube thumbnails, LinkedIn banners, X feed images, and Open Graph cards—with automatic center-cropping so subjects never look stretched.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Privacy & Security Section */}
      <section
        id="privacy"
        className="border-b border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0B111E]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span>Zero-Upload Architecture</span>
              </div>
              <h2 className="font-display mt-3 text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                Your Photos Never Leave Your Device
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Unlike server-based image tools that upload your files to remote cloud queues, CrispScale executes every pixel resize, crop, and compression step strictly inside your browser&apos;s memory using native HTML5 Canvas APIs.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    Zero Server Storage or Logging
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    No temporary cloud buckets, no third-party image APIs, and no registration walls.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    Automatic Memory Cleanup
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Temporary object URLs are revoked immediately when you reset or close the workspace.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section
        id="faq"
        className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#090D16]"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300">
              Clear answers on formats, image quality, and browser-based privacy.
            </p>
          </div>

          <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/70 sm:px-6 sm:py-5 dark:hover:bg-slate-800/40"
                  >
                    <span className="font-display text-sm font-semibold text-slate-950 sm:text-base dark:text-white">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6 dark:text-slate-400">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
