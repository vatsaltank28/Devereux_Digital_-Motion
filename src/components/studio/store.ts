"use client";

import { useSyncExternalStore } from "react";
import { businessOf, emptyProfile, firstGap, steps, type Profile, type StepId } from "@/data/studio/strategy";

/**
 * Studio state. Kept in this browser tab only (sessionStorage), so a refresh or a visit to another page does not lose
 * it, and closing the tab clears it. Nothing is sent anywhere. The campaign and the enquiry form read the same profile.
 */
export interface StudioState { started: boolean; step: StepId; reached: number; profile: Profile }

const KEY = "dd-studio";
const initial: StudioState = { started: false, step: "business", reached: 0, profile: emptyProfile };
let state: StudioState | null = null;
const listeners = new Set<() => void>();

/** Saved answers may be damaged or from an older version of the page: keep what still fits and drop the rest. */
function restore(saved: StudioState): StudioState {
  const kind = (v: unknown) => (Array.isArray(v) ? "list" : typeof v);
  const fits = (key: string, v: unknown) =>
    key === "budget" ? v === null || typeof v === "number" : key === "channels" ? v === null || Array.isArray(v) : v !== null && kind(v) === kind(emptyProfile[key as keyof Profile]);
  const profile = { ...emptyProfile, ...Object.fromEntries(Object.entries(saved.profile).filter(([k, v]) => k in emptyProfile && fits(k, v))) } as Profile;
  if (profile.business !== "custom" && !businessOf(profile)) profile.business = "";
  return { started: saved.started === true, reached: Number(saved.reached) || 0, step: firstGap(profile, saved.step), profile };
}

function read(): StudioState {
  if (state) return state;
  state = initial;
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as StudioState | null;
    if (saved?.profile && steps.some((s) => s.id === saved.step)) state = restore(saved);
  } catch {
    // Storage blocked or unreadable: the Studio still works, it just starts fresh.
  }
  return state;
}

function write(next: StudioState) {
  state = next;
  try {
    if (next === initial) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Same as above: keep going without saving.
  }
  listeners.forEach((l) => l());
}

export const studio = {
  read,
  start: () => write({ ...read(), started: true }),
  leave: () => write({ ...read(), started: false }),
  restart: () => write(initial),
  go: (step: StepId) => write({ ...read(), step, reached: Math.max(read().reached, steps.findIndex((s) => s.id === step)) }),
  set: (change: Partial<Profile> | ((p: Profile) => Profile)) => {
    const s = read();
    write({ ...s, profile: typeof change === "function" ? change(s.profile) : { ...s.profile, ...change } });
  },
};

export const useStudio = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    read,
    () => initial,
  );
