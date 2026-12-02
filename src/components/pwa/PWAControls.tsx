import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Download, RefreshCw, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { UsePWAResult } from '../../hooks/usePWA';
import { Button } from '../ui/Button';

export const OfflineStatusBanner: React.FC<{ isOnline: boolean }> = ({ isOnline }) => {
  if (isOnline) return null;
  return (
    <div
      role="status"
      className="no-print rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/50 px-4 py-3 text-sm text-amber-950 dark:text-amber-100 flex items-center gap-3"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
      <p className="text-xs sm:text-sm leading-relaxed">
        <strong>Offline Mode Active:</strong> All 6 learning worlds, 37 stages, and practice activities
        continue working locally. Your progress saves safely to this browser&apos;s IndexedDB.
      </p>
    </div>
  );
};

export const UpdateAvailableBanner: React.FC<{
  pwa: UsePWAResult;
}> = ({ pwa }) => {
  if (!pwa.needRefresh) return null;
  return (
    <div
      role="status"
      className="no-print rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <RefreshCw className="h-4 w-4 shrink-0 mt-0.5 text-[var(--accent-primary)]" aria-hidden="true" />
        <div className="space-y-0.5 text-xs sm:text-sm">
          <p className="font-semibold text-[var(--text-primary)]">
            A newer version of SummitQuest is ready
          </p>
          <p className="text-[var(--text-secondary)]">
            Finish checking any open question first, then apply the update safely.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Button variant="primary" size="sm" onClick={() => void pwa.applyUpdate()}>
          <span>Update Now</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={pwa.dismissUpdate}>
          <span>Later</span>
        </Button>
      </div>
    </div>
  );
};

export const IOSInstallGuideModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 id="ios-install-title" className="text-lg font-bold text-[var(--text-primary)]">
              Install SummitQuest on iPhone or iPad
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close installation guide"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="space-y-2.5 text-sm text-[var(--text-secondary)] list-decimal pl-5 leading-relaxed">
          <li>
            Tap the <strong className="inline-flex items-center gap-1 text-[var(--text-primary)]"><Share className="h-3.5 w-3.5" aria-hidden="true" /> Share</strong> button in Safari&apos;s toolbar.
          </li>
          <li>
            Scroll down and tap <strong className="text-[var(--text-primary)]">Add to Home Screen</strong>.
          </li>
          <li>
            Tap <strong className="text-[var(--text-primary)]">Add</strong> to launch SummitQuest offline anytime.
          </li>
        </ol>

        <div className="flex justify-end pt-1">
          <Button variant="primary" size="sm" onClick={onClose}>
            <span>Got it</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC<{ pwa: UsePWAResult }> = ({ pwa }) => {
  if (pwa.isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Installed for Offline App Launch</span>
      </span>
    );
  }

  if (pwa.isInstallable) {
    return (
      <Button variant="secondary" size="sm" onClick={() => void pwa.promptInstall()}>
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Install SummitQuest App</span>
      </Button>
    );
  }

  if (pwa.isIOS) {
    return (
      <Button variant="secondary" size="sm" onClick={() => pwa.setShowIOSInstructions(true)}>
        <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Add to Home Screen (iOS)</span>
      </Button>
    );
  }

  return (
    <span className="text-xs text-[var(--text-secondary)]">
      Use your browser&apos;s menu (&ldquo;Install app&rdquo; or &ldquo;Add to Home Screen&rdquo;) in a supported HTTPS/localhost browser to install SummitQuest offline.
    </span>
  );
};
