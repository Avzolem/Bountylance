"use client";

import { useEffect, useState } from "react";

export type Role = "negocio" | "creador";
export type Session = { role: Role | null; name: string };

const read = (key: string) => {
  if (typeof document === "undefined") return "";
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${key}=`));
  return hit ? decodeURIComponent(hit.slice(key.length + 1)) : "";
};

const write = (key: string, value: string) => {
  document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
};

export function getSession(): Session {
  const role = read("bounty_role");
  return { role: role === "negocio" || role === "creador" ? role : null, name: read("bounty_name") };
}

export function saveSession(role: Role, name: string) {
  write("bounty_role", role);
  write("bounty_name", name.trim());
  // Se recuerda el nombre usado en cada rol para poder alternar con un clic.
  write(`bounty_name_${role}`, name.trim());
  window.dispatchEvent(new Event("bounty-session"));
}

export const otherRole = (role: Role): Role => (role === "negocio" ? "creador" : "negocio");

/** Nombre guardado para un rol, o "" si nunca se ha entrado con él. */
export const savedName = (role: Role) => read(`bounty_name_${role}`);

/** Cambia al otro rol si ya hay un nombre guardado para él. Devuelve el rol activo o null. */
export function switchRole(): Role | null {
  const current = getSession();
  if (!current.role) return null;
  const next = otherRole(current.role);
  const name = savedName(next);
  if (!name) return null;
  saveSession(next, name);
  return next;
}

/** Sesión simple guardada en cookies. `ready` es false hasta leerla en el navegador. */
export function useSession(): Session & { ready: boolean } {
  const [state, setState] = useState<Session & { ready: boolean }>({ role: null, name: "", ready: false });
  useEffect(() => {
    const sync = () => setState({ ...getSession(), ready: true });
    sync();
    window.addEventListener("bounty-session", sync);
    return () => window.removeEventListener("bounty-session", sync);
  }, []);
  return state;
}
