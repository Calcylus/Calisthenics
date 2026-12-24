import React, { useState } from 'react';
import { Download, Upload, ShieldCheck, Database, Smartphone } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { exportBackupJson, importBackupJson } from '../services/backup';
import { detectLegacyRecords } from '../services/migration';
import PWAInstallButton from '../components/common/PWAInstallButton';

export default function Settings() {
  const { data, settings, updateSettings, replaceAll, showToast } = useAppState();
  const [backupMsg, setBackupMsg] = useState(null);
  const legacy = detectLegacyRecords();

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { data: restored, settings: restoredSettings } = await importBackupJson(file);
      replaceAll(restored, restoredSettings);
      setBackupMsg({ ok: true, text: 'Backup restored successfully to offline storage.' });
      showToast('Backup restored.');
    } catch (err) {
      setBackupMsg({ ok: false, text: err?.message || 'Backup file could not be read.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="page-stack narrow-page">
      <header className="page-header">
        <h1>Settings & data</h1>
        <p className="muted-text">
          All personal details and bodyweight fields are optional. Your training history is stored locally in IndexedDB with JSON backup control.
        </p>
      </header>

      {/* Profile & Optional Bodyweight */}
      <section className="glass-card panel-pad">
        <h2>Profile preferences</h2>
        <div className="form-grid">
          <label>
            Display name (optional)
            <input
              type="text"
              maxLength={40}
              value={settings.displayName || ''}
              onChange={(e) => updateSettings({ displayName: e.target.value })}
              placeholder="e.g. Alex"
            />
          </label>
          <label>
            Accent colour
            <select
              value={settings.accent || 'emerald'}
              onChange={(e) => updateSettings({ accent: e.target.value })}
            >
              <option value="emerald">Emerald (default)</option>
              <option value="cyan">Cyan</option>
            </select>
          </label>
          <label>
            Current bodyweight (kg) · optional
            <input
              type="number"
              min="20"
              max="300"
              step="0.1"
              value={settings.currentBodyweight || ''}
              onChange={(e) => updateSettings({ currentBodyweight: e.target.value })}
              placeholder="Leave blank if unknown"
            />
          </label>
          <label>
            Target bodyweight (kg) · optional
            <input
              type="number"
              min="20"
              max="300"
              step="0.1"
              value={settings.targetBodyweight || ''}
              onChange={(e) => updateSettings({ targetBodyweight: e.target.value })}
              placeholder="Optional"
            />
          </label>
        </div>
      </section>

      {/* Timer & Feedback Preferences */}
      <section className="glass-card panel-pad">
        <h2>Timer & alerts</h2>
        <div className="form-grid">
          <label>
            Default rest duration
            <select
              value={settings.defaultRestSeconds || 90}
              onChange={(e) => updateSettings({ defaultRestSeconds: Number(e.target.value) })}
            >
              {[60, 75, 90, 120].map((s) => (
                <option key={s} value={s}>{s} seconds</option>
              ))}
            </select>
          </label>
        </div>

        <div className="check-list" style={{ marginTop: 14 }}>
          <label className="check-item">
            <input
              type="checkbox"
              checked={Boolean(settings.soundEnabled)}
              onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
            />
            <span>Play audio chimes when timers finish</span>
          </label>
          <label className="check-item">
            <input
              type="checkbox"
              checked={Boolean(settings.vibrationEnabled)}
              onChange={(e) => updateSettings({ vibrationEnabled: e.target.checked })}
            />
            <span>Vibrate on supported mobile devices</span>
          </label>
          <label className="check-item">
            <input
              type="checkbox"
              checked={Boolean(settings.autoAdvanceSet)}
              onChange={(e) => updateSettings({ autoAdvanceSet: e.target.checked })}
            />
            <span>Automatically advance to the next set when rest finishes</span>
          </label>
        </div>
      </section>

      {/* Install PWA */}
      <section className="glass-card panel-pad">
        <h2><Smartphone size={18} className="accent-emerald" /> Install on Android or desktop</h2>
        <p className="muted-text">
          Install Calisthenics Mass Builder to your home screen for full-screen offline access to your workouts, timers and saved progress.
        </p>
        <div style={{ marginTop: 12 }}>
          <PWAInstallButton />
        </div>
      </section>

      {/* Data Backup & Migration */}
      <section className="glass-card panel-pad">
        <h2><Database size={18} className="accent-cyan" /> Data backup & legacy migration</h2>
        <p className="muted-text">
          Export your complete training history, check-ins, recovery logs and preferences as JSON before changing devices or clearing browser storage.
        </p>

        <div className="btn-group" style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              exportBackupJson(data, settings);
              showToast('Backup JSON downloaded.');
            }}
          >
            <Download size={16} />
            <span>Export backup JSON</span>
          </button>

          <label className="btn-secondary upload-btn">
            <Upload size={16} />
            <span>Import & restore backup</span>
            <input type="file" accept="application/json" hidden onChange={handleImport} />
          </label>
        </div>

        {backupMsg && (
          <p className={backupMsg.ok ? 'success-inline' : 'error-inline'} role="status">
            {backupMsg.text}
          </p>
        )}

        <div className="notice-banner" style={{ marginTop: 16 }}>
          <ShieldCheck size={18} />
          <div>
            <strong>Storage status</strong>
            <p className="muted-text">
              IndexedDB holds {data?.sessions?.length || 0} strength sessions, {data?.sprints?.length || 0} sprint sessions,
              {' '}{data?.logs?.length || 0} check-ins, and {data?.recoveryLogs?.length || 0} recovery entries.
              {data?.migrationMeta?.verified && (
                <> Migrated cleanly from <code>{data.migrationMeta.sourceKey}</code>.</>
              )}
              {legacy.hasV1 && !data?.migrationMeta?.verified && (
                <> Legacy key <code>calisthenicsMassBuilderV1</code> detected ({legacy.v1Logs} logs, {legacy.v1Weeks} weeks) and kept intact.</>
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="glass-card panel-pad">
        <h2>About this programme</h2>
        <p className="body-copy">Beginner · 6–10 push-ups · no equipment · home + occasional gym access.</p>
        <p className="muted-text">
          All four original strength sessions, the 12-week roadmap, Sierra Leone-friendly food guidance, safety checklist and exercise alternatives are preserved from your original template.
        </p>
      </section>
    </div>
  );
}
