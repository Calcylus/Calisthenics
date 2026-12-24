const SETTINGS_KEY = 'calisthenicsMassBuilderSettingsV2';

export const defaultSettings = {
  displayName: '',
  currentWeek: 1,
  currentBodyweight: '',
  targetBodyweight: '',
  defaultRestSeconds: 90,
  soundEnabled: true,
  vibrationEnabled: true,
  autoAdvanceSet: true,
  accent: 'emerald', // 'emerald' | 'cyan'
  sprintConfig: {
    warmupSec: 300,
    mobilitySec: 300,
    sprintSec: 6,
    recoverySec: 120,
    repeats: 3,
    cooldownSec: 300,
  },
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    const parsed = JSON.parse(raw);
    return {
      ...defaultSettings,
      ...parsed,
      sprintConfig: {
        ...defaultSettings.sprintConfig,
        ...(parsed?.sprintConfig || {}),
      },
    };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Could not save preferences', err);
  }
}
