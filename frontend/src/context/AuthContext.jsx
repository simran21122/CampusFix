import { createContext, useContext, useEffect, useRef, useState } from "react";
import API from "../services/api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const token = localStorage.getItem("campusfix_token");
    if (!token) { queueMicrotask(() => setReady(true)); return; }
    API.get("/auth/me").then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem("campusfix_token"))
      .finally(() => setReady(true));
  }, []);
  const signIn = async (credentials) => {
    const { data } = await API.post("/auth/login", credentials);
    localStorage.setItem("campusfix_token", data.token); setUser(data.user); return data.user;
  };
  const register = async (details) => {
    const { data } = await API.post("/auth/register", details);
    localStorage.setItem("campusfix_token", data.token); setUser(data.user); return data.user;
  };
  const signOut = () => { localStorage.removeItem("campusfix_token"); setUser(null); };
  return <AuthContext.Provider value={{ user, ready, signIn, register, signOut }}>{children}</AuthContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
