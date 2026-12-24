// Verified, idempotent migration from legacy localStorage keys into IndexedDB.
// NEVER deletes calisthenicsMassBuilderV1 before verification, preserving original records safely.

import { createEmptyAppData, normalizeAppData, readAppData, writeAppData } from './database';

export const LEGACY_V1_KEY = 'calisthenicsMassBuilderV1';
export const LEGACY_V2_KEY = 'calisthenicsMassBuilderV2';

function safeReadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function makeLogId(log, index) {
  const datePart = String(log?.date || '').replace(/\W+/g, '');
  const pushPart = String(log?.pushups ?? '');
  const wtPart = String(log?.weight ?? '');
  return `migrated-${datePart}-${pushPart}-${wtPart}-${index}`;
}

export async function initializeAndMigrateData() {
  const existing = await readAppData();
  if (existing) {
    // Already migrated or initialized in IndexedDB; avoid duplicate migration
    return { data: existing, migratedFrom: null, status: 'ready' };
  }

  const v2 = safeReadJson(LEGACY_V2_KEY);
  const v1 = safeReadJson(LEGACY_V1_KEY);

  if (!v2 && !v1) {
    const fresh = createEmptyAppData();
    await writeAppData(fresh);
    return { data: fresh, migratedFrom: null, status: 'fresh' };
  }

  const sourceKey = v2 ? LEGACY_V2_KEY : LEGACY_V1_KEY;
  const source = v2 || v1;

  const rawLogs = Array.isArray(source.logs) ? source.logs : [];
  const normalizedLogs = rawLogs.map((l, idx) => ({
    id: l.id || makeLogId(l, idx),
    date: l.date || new Date().toLocaleDateString(),
    isoDate: l.isoDate || new Date().toISOString(),
    pushups: l.pushups !== undefined && l.pushups !== '' ? l.pushups : '—',
    squats: l.squats !== undefined ? l.squats : '',
    plankSeconds: l.plankSeconds !== undefined ? l.plankSeconds : '',
    weight: l.weight || '',
    note: l.note || '',
  }));

  const normalizedSessions = Array.isArray(source.sessions)
    ? source.sessions.map((s, idx) => ({
        id: s.id || `session-migrated-${idx}`,
        date: s.date || new Date().toISOString(),
        planId: s.planId || s.plan || 'workout',
        planTitle: s.planTitle || s.plan || 'Workout session',
        week: Number(s.week) || 1,
        durationSec: Number(s.durationSec) || 0,
        restSec: Number(s.restSec) || 0,
        setsCompleted: Number(s.setsCompleted) || 0,
        repsLogged: Number(s.repsLogged) || 0,
        exercisesCompleted: Number(s.exercisesCompleted) || 0,
      }))
    : [];

  const normalizedSprints = Array.isArray(source.sprints)
    ? source.sprints.map((s, idx) => ({
        id: s.id || `sprint-migrated-${idx}`,
        date: s.date || new Date().toISOString(),
        week: Number(s.week) || 1,
        repeats: Number(s.repeats) || 3,
        sprintSec: Number(s.sprintSec) || 6,
        recoverySec: Number(s.recoverySec) || 120,
        durationSec: Number(s.durationSec) || 0,
      }))
    : [];

  const migrated = normalizeAppData({
    checks: source.checks || {},
    logs: normalizedLogs,
    sessions: normalizedSessions,
    sprints: normalizedSprints,
    mastered: source.exerciseRecords || source.mastered || {},
    recoveryLogs: Array.isArray(source.recoveryLogs) ? source.recoveryLogs : [],
    mealChecks: source.mealChecks || {},
    migrationMeta: {
      sourceKey,
      migratedAt: new Date().toISOString(),
      logCount: normalizedLogs.length,
      sessionCount: normalizedSessions.length,
      checksWeeks: Object.keys(source.checks || {}).length,
      verified: false,
    },
  });

  await writeAppData(migrated);

  // Verify round-trip read before marking verified (and keep legacy key intact)
  const verifiedRead = await readAppData();
  const isVerified = Boolean(
    verifiedRead &&
    verifiedRead.logs.length === normalizedLogs.length &&
    Object.keys(verifiedRead.checks).length === Object.keys(migrated.checks).length
  );

  if (isVerified) {
    migrated.migrationMeta.verified = true;
    await writeAppData(migrated);
  }

  return {
    data: migrated,
    migratedFrom: sourceKey,
    status: isVerified ? 'migrated' : 'partial',
  };
}

export function detectLegacyRecords() {
  const v1 = safeReadJson(LEGACY_V1_KEY);
  const v2 = safeReadJson(LEGACY_V2_KEY);
  return {
    hasV1: Boolean(v1),
    v1Weeks: v1?.checks ? Object.keys(v1.checks).length : 0,
    v1Logs: Array.isArray(v1?.logs) ? v1.logs.length : 0,
    hasV2: Boolean(v2),
  };
}
