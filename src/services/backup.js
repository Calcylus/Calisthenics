import { normalizeAppData, writeAppData } from './database';
import { defaultSettings, saveSettings } from './settings';

export function exportBackupJson(data, settings) {
  const payload = {
    app: 'Calisthenics Mass Builder',
    version: 2,
    exportedAt: new Date().toISOString(),
    data: normalizeAppData(data),
    settings: { ...defaultSettings, ...settings },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `calisthenics-mass-builder-backup-${stamp}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importBackupJson(file) {
  if (!file) throw new Error('No file selected');
  const text = await file.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }
  const rawData = parsed?.data || parsed;
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    throw new Error('Invalid backup structure.');
  }
  const restoredData = normalizeAppData(rawData);
  await writeAppData(restoredData);

  let restoredSettings = null;
  if (parsed?.settings && typeof parsed.settings === 'object') {
    restoredSettings = {
      ...defaultSettings,
      ...parsed.settings,
      sprintConfig: {
        ...defaultSettings.sprintConfig,
        ...(parsed.settings.sprintConfig || {}),
      },
    };
    saveSettings(restoredSettings);
  }
  return { data: restoredData, settings: restoredSettings };
}
