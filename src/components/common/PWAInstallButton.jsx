import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export default function PWAInstallButton({ compact = false }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOS, setShowIOS] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        className={compact ? 'btn-secondary btn-sm' : 'btn-primary install-btn'}
        onClick={install}
      >
        <Download size={15} />
        <span>{compact ? 'Install' : 'Install app'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          className={compact ? 'btn-secondary btn-sm' : 'btn-secondary install-btn'}
          onClick={() => setShowIOS(true)}
        >
          <Download size={15} />
          <span>Install on iOS</span>
        </button>
        {showIOS && (
          <div className="modal-overlay" role="presentation" onClick={() => setShowIOS(false)}>
            <div className="glass-card ios-guide-modal" onClick={(e) => e.stopPropagation()}>
              <div className="panel-title-row">
                <h3>Install on iPhone or iPad</h3>
                <button type="button" className="icon-btn" onClick={() => setShowIOS(false)} aria-label="Close">
                  <X size={16} />
                </button>
              </div>
              <ol className="step-list">
                <li>Tap the <strong>Share</strong> button in Safari.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Launch Calisthenics Mass Builder from your home screen.</li>
              </ol>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
