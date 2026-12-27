import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { AboutPage } from './components/AboutPage';
import { AccountModal } from './components/AccountModal';
import { AdminPanel } from './components/AdminPanel';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroUpload } from './components/HeroUpload';
import { LandingSections } from './components/LandingSections';
import { ResizerWorkspace } from './components/ResizerWorkspace';
import { useAuth } from './context/AuthContext';
import { SavedPresetDoc } from './services/firestoreService';
import { LoadedImage, PageRoute, SamplePhoto } from './types/image';
import { loadImageFromFile, loadSampleImage } from './utils/imageProcessor';

export default function App() {
  const { authError, clearAuthError } = useAuth();
  const [route, setRoute] = useState<PageRoute>('home');
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [externalPreset, setExternalPreset] = useState<SavedPresetDoc | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedUrlRef = useRef<string | null>(null);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        localStorage.setItem('crispscale-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const replaceLoadedImage = useCallback((nextImage: LoadedImage | null) => {
    if (loadedUrlRef.current) {
      URL.revokeObjectURL(loadedUrlRef.current);
    }
    loadedUrlRef.current = nextImage ? nextImage.previewUrl : null;
    setLoadedImage(nextImage);
  }, []);

  useEffect(() => {
    return () => {
      if (loadedUrlRef.current) {
        URL.revokeObjectURL(loadedUrlRef.current);
      }
    };
  }, []);

  const handleFileSelected = useCallback(
    async (file: File) => {
      setIsLoadingImage(true);
      setUploadError(null);
      try {
        const loaded = await loadImageFromFile(file);
        replaceLoadedImage(loaded);
        setRoute('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        setUploadError(
          err instanceof Error ? err.message : 'Unable to open this image.'
        );
      } finally {
        setIsLoadingImage(false);
      }
    },
    [replaceLoadedImage]
  );

  const handleSampleSelect = async (sample: SamplePhoto) => {
    setIsLoadingImage(true);
    setUploadError(null);
    try {
      const loaded = await loadSampleImage(sample.src, sample.filename);
      replaceLoadedImage(loaded);
      setRoute('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to load sample image.'
      );
    } finally {
      setIsLoadingImage(false);
    }
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleFileSelected(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFileSelected]);

  const handleTriggerUpload = () => {
    if (route !== 'home') {
      setRoute('home');
    }
    fileInputRef.current?.click();
  };

  const handleNavigate = (nextRoute: PageRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'home' && sectionId) {
      window.setTimeout(() => {
        if (sectionId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const el = document.getElementById(sectionId);
          el?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleFileSelected(file);
          }
          e.target.value = '';
        }}
      />

      <Header
        currentRoute={route}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
        onTriggerUpload={handleTriggerUpload}
        onOpenAccount={() => setAccountModalOpen(true)}
      />

      {authError && (
        <div
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              aria-label="Dismiss auth message"
              className="rounded p-1 hover:bg-red-100 dark:hover:bg-red-900/40"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {route === 'home' && (
          <main>
            {loadedImage ? (
              <ResizerWorkspace
                image={loadedImage}
                externalPreset={externalPreset}
                onConsumeExternalPreset={() => setExternalPreset(null)}
                onReplaceImage={handleTriggerUpload}
                onCloseWorkspace={() => replaceLoadedImage(null)}
              />
            ) : (
              <HeroUpload
                isLoading={isLoadingImage}
                errorMessage={uploadError}
                onFileSelected={(file) => void handleFileSelected(file)}
                onBrowseClick={handleTriggerUpload}
                onSampleSelect={(sample) => void handleSampleSelect(sample)}
              />
            )}

            <LandingSections onTriggerUpload={handleTriggerUpload} />
          </main>
        )}

        {route === 'about' && (
          <AboutPage
            onNavigate={handleNavigate}
            onTriggerUpload={handleTriggerUpload}
          />
        )}

        {route === 'contact' && (
          <ContactPage onBackHome={() => handleNavigate('home', 'home')} />
        )}

        {route === 'admin' && (
          <AdminPanel onBackHome={() => handleNavigate('home', 'home')} />
        )}
      </div>

      <Footer onNavigate={handleNavigate} />

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onApplyPreset={
          loadedImage
            ? (preset) => {
                setExternalPreset(preset);
                setRoute('home');
              }
            : undefined
        }
      />
    </div>
  );
}
