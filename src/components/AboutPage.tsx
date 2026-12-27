import React from 'react';
import { ArrowRight, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { PageRoute } from '../types/image';

interface AboutPageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onTriggerUpload: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigate,
  onTriggerUpload,
}) => {
  return (
    <main className="bg-slate-50 py-14 sm:py-20 dark:bg-[#090D16]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="border-b border-slate-200 pb-10 dark:border-slate-800">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            About CrispScale
          </p>
          <h1
            className="font-display mt-3 text-balance font-extrabold tracking-tight text-slate-950 dark:text-white"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', lineHeight: 1.1 }}
          >
            Fast, Private Image Optimization Without Server Uploads
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            CrispScale was built around a straightforward principle: resizing, compressing, and converting everyday images should take seconds—without creating an account, waiting on upload queues, or handing private files to third-party servers.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <Cpu className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display mt-4 text-base font-bold text-slate-950 dark:text-white">
              Browser-Native Engine
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Powered by standard HTML5 Canvas 2D rendering with progressive multi-pass downscaling for sharp details at any dimension.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-display mt-4 text-base font-bold text-slate-950 dark:text-white">
              Privacy by Design
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every operation runs locally on your machine. No analytics trackers scan your files, and nothing is ever transmitted over the network.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display mt-4 text-base font-bold text-slate-950 dark:text-white">
              Built for Web &amp; Creators
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Tailored for developers optimizing Core Web Vitals, designers preparing social assets, and teams shipping lightweight media.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
            Why Local Processing Matters
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <p>
              Modern browsers include hardware-accelerated graphics pipelines capable of decoding, scaling, and re-encoding multi-megabyte JPG, PNG, and WEBP files in tens of milliseconds. By shifting image processing to your device, CrispScale eliminates upload latency and keeps sensitive photography, ID scans, and unreleased product imagery completely under your control.
            </p>
            <p>
              Have a feature request or spotted an issue? Reach out anytime on our Contact page or jump straight back into the editor.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onTriggerUpload}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <span>Resize an Image</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
