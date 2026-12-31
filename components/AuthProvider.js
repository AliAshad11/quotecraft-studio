"use client";
import { createContext, useContext, useEffect, useState } from "react";
const Ctx = createContext({ user: undefined, billingConfigured: false, refresh: () => {} });
export const useAuth = () => useContext(Ctx);
export const isMirror = process.env.NEXT_PUBLIC_STATIC_MIRROR === "true";

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ user: undefined, billingConfigured: false, paddleClientToken: null, paddleEnv: "sandbox" });
  async function refresh() {
    if (isMirror) { setState((s) => ({ ...s, user: null })); return; }
    try {
      const d = await (await fetch("/api/auth/me")).json();
      setState({ user: d.user, billingConfigured: d.billingConfigured, paddleClientToken: d.paddleClientToken, paddleEnv: d.paddleEnv });
    } catch { setState((s) => ({ ...s, user: null })); }
  }
  useEffect(() => { refresh(); }, []);
  return <Ctx.Provider value={{ ...state, refresh }}>{children}</Ctx.Provider>;
}
