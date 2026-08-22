import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../api/services/authService";
import * as userService from "../api/services/userService";

const AuthContext = createContext(null);

const TOKEN_KEY = "vitrin_token";
const USER_KEY = "vitrin_user";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [initializing, setInitializing] = useState(true);

  const persistSession = useCallback((newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  // Keep in sync with a 401 raised anywhere via axios (expired/invalid token)
  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("vitrin:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("vitrin:unauthorized", handleUnauthorized);
  }, [logout]);

  // Re-validate the stored user against the server on first load
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token || !user?._id) {
        setInitializing(false);
        return;
      }
      try {
        const res = await userService.getUser(user._id);
        if (!cancelled && res?.data?.[0]) {
          const fresh = res.data[0];
          const merged = { ...user, ...fresh };
          setUser(merged);
          localStorage.setItem(USER_KEY, JSON.stringify(merged));
        }
      } catch {
        if (!cancelled) logout();
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkPhone = useCallback((phoneNumber) => authService.checkPhone(phoneNumber), []);

  const loginWithOtp = useCallback(
    async (phoneNumber, code) => {
      const res = await authService.loginWithOtp(phoneNumber, code);
      persistSession(res.data.token, res.data.user);
      return res;
    },
    [persistSession],
  );

  const loginWithPassword = useCallback(
    async (phoneNumber, password) => {
      const res = await authService.loginWithPassword(phoneNumber, password);
      persistSession(res.data.token, res.data.user);
      return res;
    },
    [persistSession],
  );

  const resendCode = useCallback((phoneNumber) => authService.resendCode(phoneNumber), []);

  const forgetPassword = useCallback(
    (phoneNumber, code, newPassword) =>
      authService.forgetPassword(phoneNumber, code, newPassword),
    [],
  );

  const refreshUser = useCallback(async () => {
    if (!user?._id) return;
    const res = await userService.getUser(user._id);
    if (res?.data?.[0]) {
      const merged = { ...user, ...res.data[0] };
      setUser(merged);
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
    }
  }, [user]);

  const updateProfile = useCallback(
    async (data) => {
      const res = await userService.updateUser(user._id, data);
      const merged = { ...user, ...res.data };
      setUser(merged);
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return res;
    },
    [user],
  );

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === "admin" || user?.role === "superAdmin",
      isSuperAdmin: user?.role === "superAdmin",
      initializing,
      checkPhone,
      loginWithOtp,
      loginWithPassword,
      resendCode,
      forgetPassword,
      refreshUser,
      updateProfile,
      logout,
    }),
    [
      token,
      user,
      initializing,
      checkPhone,
      loginWithOtp,
      loginWithPassword,
      resendCode,
      forgetPassword,
      refreshUser,
      updateProfile,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
