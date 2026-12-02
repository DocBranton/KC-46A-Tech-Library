// Adapted from Idea Forge II WingDock.tsx blob ae0d958e73b1e5452018e223fb1ec064d46e67fb; home/publication contexts replace home/project.
import { useCallback, useState } from 'react';
export type DockMode = "rail" | "normal" | "wide";
const KEY = "pubs-wing-dock"; // + "-home" / "-project", sessionStorage

/** Default: closed (rail) on the dashboard, open inside a project. */
export const defaultDock = (inPublication: boolean): DockMode => (inPublication ? "normal" : "rail");

export function readDockMode(inPublication: boolean, store: Pick<Storage, "getItem"> | null = safeSession()): DockMode {
  try {
    const v = store?.getItem(`${KEY}-${inPublication ? "publication" : "home"}`);
    return v === "rail" || v === "wide" || v === "normal" ? v : defaultDock(inPublication);
  } catch {
    return defaultDock(inPublication);
  }
}
function safeSession(): Storage | null { try { return window.sessionStorage; } catch { return null; } }

/** Drawer mode for the dashboard vs a project; a user's choice is remembered for this browser session only. */
export function useDockMode(inPublication: boolean): [DockMode, (m: DockMode) => void] {
  const [modes, setModes] = useState(() => ({ home: readDockMode(false), publication: readDockMode(true) }));
  const ctx = inPublication ? "publication" : "home";
  const set = useCallback((m: DockMode) => {
    setModes((prev) => ({ ...prev, [ctx]: m }));
    try { safeSession()?.setItem(`${KEY}-${ctx}`, m); } catch { /* private window */ }
  }, [ctx]);
  return [modes[ctx], set];
}

