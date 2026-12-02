import { useAzuleStore } from "../store/azuleStore";
import { Loader2, RefreshCw, AlertCircle, CheckCircle2, Cloud, CloudOff } from "lucide-react";

export function AzuleHeader() {
  const { project, isComputing, lastComputedAt, error, recompute, syncStatus, lastSyncedAt, syncFromNeon, forceSyncFromNeon } = useAzuleStore();
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-[var(--color-azule-border)] px-4 py-2.5 flex items-center justify-between">
      <div>
        <div className="text-sm font-semibold">{project.meta.name}</div>
        <div className="text-xs text-[var(--color-azule-muted)]">{project.meta.location}</div>
      </div>
      <div className="flex items-center gap-3">
        {syncStatus === "loading" && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-azule-muted)]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Synchro NEON…
          </span>
        )}
        {syncStatus === "synced" && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-azule-success)]" title={lastSyncedAt || ""}>
            <Cloud className="w-3.5 h-3.5" /> NEON synchronisé
          </span>
        )}
        {syncStatus === "error" && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-azule-danger)]" title="Vérifie la table azule_projects + RLS dans NEON">
            <CloudOff className="w-3.5 h-3.5" /> NEON non synchronisé - données locales seules
          </span>
        )}
        {syncStatus === "idle" && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-azule-muted)]">
            <Cloud className="w-3.5 h-3.5" /> NEON en attente
          </span>
        )}
        {isComputing && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-azule-muted)]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Calcul…
          </span>
        )}
        {error && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-azule-danger)]">
            <AlertCircle className="w-3.5 h-3.5" /> {error.slice(0, 60)}
          </span>
        )}
        {!isComputing && !error && lastComputedAt && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-azule-success)]">
            <CheckCircle2 className="w-3.5 h-3.5" /> À jour
          </span>
        )}
        <button
          onClick={() => syncFromNeon()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--color-azule-border)] text-xs hover:bg-[var(--color-azule-bg)]"
          title="Recharger le projet partagé depuis NEON"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Sync NEON
        </button>
        <button
          onClick={() => forceSyncFromNeon()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-orange-300 bg-orange-50 text-xs text-orange-700 hover:bg-orange-100"
          title="Ecraser mon local par la version NEON du promoteur"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Recharger depuis NEON
        </button>
        <button
          onClick={recompute}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-azule-primary)] text-white text-xs hover:bg-[var(--color-azule-primary-h)]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Recalculer
        </button>
      </div>
    </header>
  );
}
