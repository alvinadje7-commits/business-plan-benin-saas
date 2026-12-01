import { client } from "../supabase/client";

const TABLE = "azule_projects";
const ROW_ID = "azule-main";

// Charge le projet partagé depuis NEON. Retourne null si pas de ligne / ligne vide / erreur.
export async function loadAzuleProjectFromNeon(): Promise<{ project: any; updatedAt: string } | null> {
  try {
    const { data, error } = await client.from(TABLE).select("*").eq("id", ROW_ID) as any;
    if (error) return null;
    const rows = Array.isArray(data) ? data : [];
    if (rows.length === 0) return null;
    const row = rows[0];
    if (!row?.project || typeof row.project !== "object" || Object.keys(row.project).length === 0) return null;
    return { project: row.project, updatedAt: row.updated_at || "" };
  } catch {
    return null;
  }
}

// Sauvegarde le projet dans NEON (update puis insert si la ligne n'existe pas).
export async function saveAzuleProjectToNeon(project: unknown): Promise<boolean> {
  try {
    const updatedAt = new Date().toISOString();
    const { data: updated } = (await client.from(TABLE).update({ project, updated_at: updatedAt }).eq("id", ROW_ID).select() as any) || {};
    if (Array.isArray(updated) && updated.length > 0) return true;
    const { error } = (await client.from(TABLE).insert({ id: ROW_ID, project, updated_at: updatedAt }).select() as any) || {};
    if (error) return false;
    return true;
  } catch {
    return false;
  }
}
