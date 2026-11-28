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
  window.dispatchEvent(new Event("bounty-session"));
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
