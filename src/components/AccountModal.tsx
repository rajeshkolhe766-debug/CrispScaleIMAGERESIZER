import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  LogOut,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FORMAT_META } from '../data/presets';
import { SavedPresetDoc } from '../services/firestoreService';
import { OutputFormat } from '../types/image';
import { calculateSavings, formatBytes } from '../utils/imageProcessor';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyPreset?: (preset: SavedPresetDoc) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onApplyPreset,
}) => {
  const {
    user,
    profile,
    savedPresets,
    history,
    isLoadingUserData,
    logout,
    removePreset,
    removeHistoryItem,
    saveUserDefaults,
  } = useAuth();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [defaultFormat, setDefaultFormat] = useState<OutputFormat>(
    profile?.defaultFormat ?? 'image/webp'
  );
  const [defaultQuality, setDefaultQuality] = useState<number>(
    profile?.defaultQuality ?? 85
  );
  const [savingDefaults, setSavingDefaults] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setDefaultFormat(profile.defaultFormat);
      setDefaultQuality(profile.defaultQuality);
    }
  }, [profile]);

  if (!isOpen || !user) return null;

  const handleSaveDefaults = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDefaults(true);
    setSavedNotice(null);
    setActionError(null);
    try {
      await saveUserDefaults({
        displayName: displayName.trim() || 'CrispScale User',
        defaultFormat,
        defaultQuality,
      });
      setSavedNotice('Preferences saved to your account.');
      window.setTimeout(() => setSavedNotice(null), 3000);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not update preferences.'
      );
    } finally {
      setSavingDefaults(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <UserIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="account-modal-title"
                className="font-display truncate text-lg font-bold text-slate-950 dark:text-white"
              >
                {profile?.displayName || user.displayName || 'CrispScale Account'}
              </h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account modal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Cumulative Synced Stats */}
        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Images Optimized
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-slate-950 tabular-nums dark:text-white">
              {profile?.totalImagesOptimized ?? 0}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Total Bytes Saved
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatBytes(profile?.totalBytesSaved ?? 0)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Saved Presets
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-slate-950 tabular-nums dark:text-white">
              {savedPresets.length}
            </div>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {actionError}
          </div>
        )}

        {/* Default Export Preferences */}
        <form
          onSubmit={handleSaveDefaults}
          className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800"
        >
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
            Default Optimization Preferences
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="pref-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Display Name
              </label>
              <input
                id="pref-name"
                type="text"
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="pref-format"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Default Format
              </label>
              <select
                id="pref-format"
                value={defaultFormat}
                onChange={(e) => setDefaultFormat(e.target.value as OutputFormat)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="image/webp">WEBP</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="pref-quality"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Default Quality (%)
              </label>
              <input
                id="pref-quality"
                type="number"
                min={10}
                max={100}
                value={defaultQuality}
                onChange={(e) =>
                  setDefaultQuality(
                    Math.min(100, Math.max(10, Number(e.target.value) || 85))
                  )
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-950 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{savedNotice}</span>
              </span>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Applied automatically when loading new images.
              </span>
            )}
            <button
              type="submit"
              disabled={savingDefaults}
              className="inline-flex h-9 items-center rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
            >
              {savingDefaults ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>

        {/* Saved Custom Presets */}
        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
              Saved Custom Presets
            </h3>
          </div>

          {isLoadingUserData ? (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Loading your saved presets...
            </p>
          ) : savedPresets.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              No custom presets saved yet. Open any image in the resizer and click &ldquo;Save Preset&rdquo; to sync dimensions across devices.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {savedPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {preset.name}
                    </div>
                    <div className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {preset.width}×{preset.height} px · {FORMAT_META[preset.format].label} · {preset.quality}% · {preset.fitMode}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onApplyPreset && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyPreset(preset);
                          onClose();
                        }}
                        className="h-8 rounded-lg bg-slate-100 px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        Apply
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete preset ${preset.name}`}
                      onClick={() => void removePreset(preset.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Optimization History Log */}
        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
              Recent Optimization History
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Metadata only—your actual image files are never uploaded or stored.
          </p>

          {history.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Download a resized or compressed image while signed in to track your byte savings here.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {history.map((entry) => {
                const savings = calculateSavings(entry.originalSize, entry.outputSize);
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {entry.filename}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                        {entry.outputWidth}×{entry.outputHeight} · {FORMAT_META[entry.outputFormat].label} · {formatBytes(entry.originalSize)} → {formatBytes(entry.outputSize)} ({savings.label})
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove history item ${entry.filename}`}
                      onClick={() => void removeHistoryItem(entry.id)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
