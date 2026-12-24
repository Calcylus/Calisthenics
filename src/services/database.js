// IndexedDB persistence layer for structured training data.
// Falls back cleanly to localStorage if IndexedDB is unavailable in restricted contexts.

const DB_NAME = 'calisthenicsMassBuilderDB';
const DB_VERSION = 1;
const STORE_NAME = 'appState';
const STATE_KEY = 'main';
const FALLBACK_KEY = 'calisthenicsMassBuilderDB_fallback';

export function createEmptyAppData() {
  return {
    version: 2,
    checks: {}, // { 'week-1': [0, 1] }
    logs: [], // [{ id, date, isoDate, pushups, squats, plankSeconds, weight, note }]
    sessions: [], // [{ id, date, planId, planTitle, week, durationSec, restSec, setsCompleted, repsLogged, exercisesCompleted }]
    sprints: [], // [{ id, date, week, repeats, sprintSec, recoverySec, durationSec }]
    recoveryLogs: [], // [{ id, date, sleepHours, soreness, fatigue, note }]
    mealChecks: {}, // { '2026-12-23': { breakfast: true, lunch: true, ... } }
    mastered: {}, // { 'push-up': true }
    migrationMeta: null,
  };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function readAppData() {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => {
        db.close();
        if (req.result && typeof req.result === 'object') {
          resolve(normalizeAppData(req.result));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch (err) {
    console.warn('IndexedDB read fallback to localStorage:', err?.message || err);
    try {
      const raw = localStorage.getItem(FALLBACK_KEY);
      return raw ? normalizeAppData(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }
}

export async function writeAppData(data) {
  const clean = normalizeAppData(data);
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(clean, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch (err) {
    console.warn('IndexedDB write fallback to localStorage:', err?.message || err);
  }
  // Keep lightweight mirror so backup recovery always works if IDB gets restricted
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(clean));
  } catch {
    // ignore quota warnings on mirror
  }
  return clean;
}

export function normalizeAppData(input) {
  const base = createEmptyAppData();
  if (!input || typeof input !== 'object' || Array.isArray(input)) return base;
  return {
    ...base,
    ...input,
    checks: input.checks && typeof input.checks === 'object' && !Array.isArray(input.checks) ? input.checks : {},
    logs: Array.isArray(input.logs) ? input.logs : [],
    sessions: Array.isArray(input.sessions) ? input.sessions : [],
    sprints: Array.isArray(input.sprints) ? input.sprints : [],
    recoveryLogs: Array.isArray(input.recoveryLogs) ? input.recoveryLogs : [],
    mealChecks: input.mealChecks && typeof input.mealChecks === 'object' && !Array.isArray(input.mealChecks) ? input.mealChecks : {},
    mastered: input.mastered && typeof input.mastered === 'object' && !Array.isArray(input.mastered) ? input.mastered : {},
  };
}
