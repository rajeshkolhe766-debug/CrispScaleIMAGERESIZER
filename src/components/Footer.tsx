import React from 'react';
import { PageRoute } from '../types/image';

interface FooterProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-white py-12 dark:bg-[#0B111E]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 border-b border-slate-200 pb-10 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          <div className="sm:col-span-2 lg:col-span-1">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home', 'home');
              }}
              className="font-display inline-flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white"
            >
              CrispScale
            </a>
            <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Free browser-based image resizer, compressor, and format converter. Fast, private, and built on HTML5 Canvas.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Tools &amp; Sections
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'home')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  Image Resizer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'how-it-works')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'features')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'faq')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Company &amp; Trust
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'privacy')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  Privacy &amp; Security
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-slate-950 dark:hover:text-white"
                >
                  Admin Panel
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Supported Formats
            </h3>
            <p className="mt-3 font-mono text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Input: JPG · JPEG · PNG · WEBP
              <br />
              Output: JPG · PNG · WEBP
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CrispScale. All image processing happens locally in your browser.</p>
          <p>No registration · No uploads · Free forever</p>
        </div>
      </div>
    </footer>
  );
};
