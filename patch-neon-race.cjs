const fs = require('fs');
let s = fs.readFileSync('src/app/azule/store/azuleStore.ts', 'utf8');
const oldSync = `      syncFromNeon: async () => {
        set({ syncStatus: "loading" });
        const loaded = await loadAzuleProjectFromNeon();`;
const newSync = `      syncFromNeon: async () => {
        set({ syncStatus: "loading" });
        const localVersionAtStart = get().project?.meta?.version ?? 0;
        const loaded = await loadAzuleProjectFromNeon();
        // Si l'utilisateur a modifié pendant le chargement, on ne l'écrase pas — on pousse son local
        if ((get().project?.meta?.version ?? 0) !== localVersionAtStart) {
          const ok = await saveAzuleProjectToNeon(get().project);
          set({ syncStatus: ok ? "synced" : "error", lastSyncedAt: ok ? new Date().toISOString() : get().lastSyncedAt });
          return;
        }`;
if (!s.includes(oldSync)) { console.log('⚠️ bloc sync non trouvé'); process.exit(1); }
s = s.replace(oldSync, newSync);
fs.writeFileSync('src/app/azule/store/azuleStore.ts', s);
console.log('✅ store patché — pas d\'écrasement pendant chargement NEON');
