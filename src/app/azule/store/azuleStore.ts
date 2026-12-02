import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AzuleProject, AzuleFinancialResult } from "../types";
import { computeFinancialResult } from "../../../lib/azule-engine/financial-result-engine";
import { buildDefaultProject } from "./default-project";
import { loadAzuleProjectFromNeon, saveAzuleProjectToNeon } from "../../../lib/neon/azule-neon";

interface AzuleState {
  project: AzuleProject;
  result: AzuleFinancialResult | null;
  isComputing: boolean;
  lastComputedAt: string | null;
  error: string | null;
  syncStatus: "idle" | "loading" | "synced" | "error";
  lastSyncedAt: string | null;
  updateProject: (patch: Partial<AzuleProject>) => void;
  updateAssumption: (fieldPath: string, value: unknown) => void;
  recompute: () => void;
  resetProject: () => void;
  syncFromNeon: () => Promise<void>;
  forceSyncFromNeon: () => Promise<void>;
  saveToNeon: () => Promise<void>;
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleRecompute(fn: () => void) {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fn, 250);
}

let neonTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleNeonSave(fn: () => void) {
  if (neonTimer) clearTimeout(neonTimer);
  neonTimer = setTimeout(fn, 1000);
}

function setDeep(obj: Record<string, unknown>, path: string, value: unknown) {
  const parts = path.split(".");
  let cur: Record<string, unknown> = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (typeof cur[k] !== "object" || cur[k] === null) cur[k] = {};
    cur = cur[k] as Record<string, unknown>;
  }
  cur[parts[parts.length - 1]] = value;
}

export const useAzuleStore = create<AzuleState>()(
  persist(
    (set, get) => ({
      project: buildDefaultProject(),
      result: null,
      isComputing: false,
      lastComputedAt: null,
      error: null,
      syncStatus: "idle",
      lastSyncedAt: null,

      updateProject: (patch) => {
        const next = { ...get().project, ...patch };
        next.meta = { ...next.meta, version: next.meta.version + 1, dateDerniereModification: new Date().toISOString() };
        set({ project: next });
        scheduleRecompute(() => get().recompute());
        scheduleNeonSave(() => get().saveToNeon());
      },

      updateAssumption: (fieldPath, value) => {
        const next = structuredClone(get().project);
        setDeep(next as unknown as Record<string, unknown>, fieldPath, value);
        next.meta = { ...next.meta, version: next.meta.version + 1, dateDerniereModification: new Date().toISOString() };
        set({ project: next });
        scheduleRecompute(() => get().recompute());
        scheduleNeonSave(() => get().saveToNeon());
      },

      recompute: () => {
        set({ isComputing: true, error: null });
        try {
          const result = computeFinancialResult(get().project);
          set({ result, isComputing: false, lastComputedAt: new Date().toISOString() });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : String(e), isComputing: false });
        }
      },

      resetProject: () => {
        set({ project: buildDefaultProject(), result: null, error: null });
        get().recompute();
        scheduleNeonSave(() => get().saveToNeon());
      },

      syncFromNeon: async () => {
        set({ syncStatus: "loading" });
        const localVersionAtStart = get().project?.meta?.version ?? 0;
        const localDateAtStart = get().project?.meta?.dateDerniereModification ?? "";
        const loaded = await loadAzuleProjectFromNeon();
        if (!loaded) {
          const ok = await saveAzuleProjectToNeon(get().project);
          set({ syncStatus: ok ? "synced" : "error", lastSyncedAt: ok ? new Date().toISOString() : get().lastSyncedAt });
          return;
        }
        const localVersion = get().project?.meta?.version ?? 0;
        const neonVersion = (loaded.project as any)?.meta?.version ?? 0;
        const neonDate = (loaded as any)?.updatedAt ?? (loaded.project as any)?.meta?.dateDerniereModification ?? "";
        const localDate = get().project?.meta?.dateDerniereModification ?? "";
        const aChangePendantChargement = (localVersion !== localVersionAtStart) || (localDate !== localDateAtStart);
        // Si NEON est plus recent en date, NEON gagne meme si version egale
        if (neonDate > localDate || neonVersion > localVersion) {
          set({ project: loaded.project as AzuleProject, syncStatus: "synced", lastSyncedAt: loaded.updatedAt });
          get().recompute();
          return;
        }
        // Si local a vraiment change pendant le chargement et qu'il est plus recent, on pousse local
        if (aChangePendantChargement && localDate > neonDate) {
          const ok = await saveAzuleProjectToNeon(get().project);
          set({ syncStatus: ok ? "synced" : "error", lastSyncedAt: ok ? new Date().toISOString() : get().lastSyncedAt });
          return;
        }
        if (neonVersion < localVersion && localDate > neonDate) {
          const ok = await saveAzuleProjectToNeon(get().project);
          set({ syncStatus: ok ? "synced" : "error", lastSyncedAt: ok ? new Date().toISOString() : get().lastSyncedAt });
        } else {
          set({ syncStatus: "synced", lastSyncedAt: loaded.updatedAt });
        }
      },

      forceSyncFromNeon: async () => {
        set({ syncStatus: "loading" });
        const loaded = await loadAzuleProjectFromNeon();
        if (loaded) {
          set({ project: loaded.project as AzuleProject, syncStatus: "synced", lastSyncedAt: loaded.updatedAt });
          get().recompute();
        } else {
          set({ syncStatus: "error" });
        }
      },

      saveToNeon: async () => {
        const localDate = get().project?.meta?.dateDerniereModification ?? "";
        const localVersion = get().project?.meta?.version ?? 0;
        const loaded = await loadAzuleProjectFromNeon();
        if (loaded) {
          const neonVersion = (loaded.project as any)?.meta?.version ?? 0;
          const neonDate = (loaded as any)?.updatedAt ?? (loaded.project as any)?.meta?.dateDerniereModification ?? "";
          if (neonDate > localDate && neonVersion >= localVersion) {
            set({ project: loaded.project as AzuleProject, syncStatus: "synced", lastSyncedAt: loaded.updatedAt });
            get().recompute();
            return;
          }
        }
        const ok = await saveAzuleProjectToNeon(get().project);
        set({ syncStatus: ok ? "synced" : "error", lastSyncedAt: ok ? new Date().toISOString() : get().lastSyncedAt });
      },
    }),
    {
      name: "azule:store:v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ project: s.project, lastComputedAt: s.lastComputedAt }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.recompute();
          // NEON est la source partagée : après réhydratation locale, on se cale sur NEON
          state.syncFromNeon();
        }
      },
    },
  ),
);
