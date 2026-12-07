import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/auth.js";
import { onUnauthorized } from "../api/client.js";
import { clearToken, getToken, setToken } from "./token.js";

export { TOKEN_KEY } from "./token.js";

// Shape: { user, loading, login, register, logout, refresh }
//   user    = { id, name, email, role, city, verified } or null for guests
//   loading = true only while a saved token is being checked with GET /auth/me
// The role always comes from the account. The client never chooses it at login.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // Any 401 on a request that carried a token means the session is no longer valid.
  useEffect(() => {
    onUnauthorized(() => {
      clearToken();
      setUser(null);
    });
    return () => onUnauthorized(null);
  }, []);

  // Restore the session on first load.
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    authApi
      .getMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        /* a 401 already cleared the token; other errors leave the visitor as a guest for now */
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email, password);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await authApi.register(payload);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  // Reload the user from GET /auth/me (for example after a verification change).
  const refresh = useCallback(async () => {
    const me = await authApi.getMe();
    setUser(me);
    return me;
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refresh }),
    [user, loading, login, register, logout, refresh]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
