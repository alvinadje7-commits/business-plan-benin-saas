import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AzuleProject, AzuleFinancialResult } from "../types";
import { computeFinancialResult } from "../../../lib/azule-engine/financial-result-engine";
import { buildDefaultProject } from "./default-project";

interface AzuleState {
  project: AzuleProject;
  result: AzuleFinancialResult | null;
  isComputing: boolean;
  lastComputedAt: string | null;
  error: string | null;
  updateProject: (patch: Partial<AzuleProject>) => void;
  updateAssumption: (fieldPath: string, value: unknown) => void;
  recompute: () => void;
  resetProject: () => void;
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleRecompute(fn: () => void) {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fn, 250);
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

      updateProject: (patch) => {
        const next = { ...get().project, ...patch };
        next.meta = { ...next.meta, version: next.meta.version + 1, dateDerniereModification: new Date().toISOString() };
        set({ project: next });
        scheduleRecompute(() => get().recompute());
      },

      updateAssumption: (fieldPath, value) => {
        const next = structuredClone(get().project);
        setDeep(next as unknown as Record<string, unknown>, fieldPath, value);
        next.meta = { ...next.meta, version: next.meta.version + 1, dateDerniereModification: new Date().toISOString() };
        set({ project: next });
        scheduleRecompute(() => get().recompute());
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
      },
    }),
    {
      name: "azule:store:v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ project: s.project, lastComputedAt: s.lastComputedAt }),
      onRehydrateStorage: () => (state) => {
        if (state) state.recompute();
      },
    },
  ),
);
