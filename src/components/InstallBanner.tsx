import React, { useState } from 'react';
import { Download, Smartphone, X, CheckCircle2 } from 'lucide-react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface InstallBannerProps {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isStandalone: boolean;
  onPromptHandled: () => void;
}

export const InstallBanner: React.FC<InstallBannerProps> = ({
  deferredPrompt,
  isStandalone,
  onPromptHandled,
}) => {
  const [showGuide, setShowGuide] = useState(false);

  if (isStandalone) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        onPromptHandled();
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        className="install-pill-btn"
        onClick={handleInstallClick}
        title="Install SkyCast on Android or Desktop"
      >
        <Download size={15} />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Install SkyCast on Android"
        >
          <div className="modal-panel glass-card install-guide-card">
            <div className="modal-header">
              <div className="inline-icon-label">
                <Smartphone size={20} />
                <h2>Install on Android</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
              >
                <X size={20} />
              </button>
            </div>

            <div className="install-steps">
              <div className="install-step">
                <CheckCircle2 size={18} className="step-icon" />
                <div>
                  <strong>Option 1 — Install directly from Chrome (PWA)</strong>
                  <p>
                    Open this app over HTTPS (or localhost via ADB) in{' '}
                    <strong>Chrome on Android</strong>, tap the{' '}
                    <strong>⋮ menu</strong>, and choose{' '}
                    <strong>&ldquo;Install app&rdquo;</strong> or{' '}
                    <strong>&ldquo;Add to Home screen&rdquo;</strong>. It runs full-screen with
                    offline support.
                  </p>
                </div>
              </div>

              <div className="install-step">
                <CheckCircle2 size={18} className="step-icon" />
                <div>
                  <strong>Option 2 — Native Android APK (Capacitor)</strong>
                  <p>
                    This project also includes Capacitor Android support. Run{' '}
                    <code>npm run cap:sync</code> and open the <code>android/</code>{' '}
                    folder in Android Studio to build &amp; install a native{' '}
                    <code>.apk</code> on your phone.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="gps-action-btn"
              onClick={() => setShowGuide(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
