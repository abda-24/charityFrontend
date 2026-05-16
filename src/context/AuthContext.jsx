import { useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/auth.service';
import { decodeToken } from '../utils/auth';
import { resolveAvatarUrl } from '../utils/userImage';
import { setUnauthorizedHandler } from '../api/client';
import { normalizeRole } from '../constants/roles';
import { STORAGE_KEYS } from '../constants/storage';
import { AuthContext } from './authContextValue';

const pickName = (storedUser, decoded) =>
  storedUser.fullName ??
  storedUser.FullName ??
  storedUser.name ??
  storedUser.userName ??
  storedUser.UserName ??
  storedUser.firstName ??
  decoded?.name ??
  decoded?.unique_name ??
  decoded?.given_name ??
  decoded?.FullName ??
  decoded?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
  decoded?.UserName ??
  decoded?.userName ??
  localStorage.getItem(STORAGE_KEYS.REGISTERED_NAME) ??
  null;

const pickRole = (storedUser, decoded) =>
  normalizeRole(
    storedUser.role ??
      storedUser.Role ??
      decoded?.role ??
      decoded?.Role ??
      decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
  );

const pickImage = (storedUser, decoded) =>
  resolveAvatarUrl(
    storedUser.profileImage ??
      storedUser.ProfileImage ??
      storedUser.profileImageUrl ??
      decoded?.profileImage ??
      decoded?.ProfileImage ??
      decoded?.profileImageUrl ??
      localStorage.getItem(STORAGE_KEYS.UPLOADED_AVATAR),
  );

const enrichUser = (storedUser, token) => {
  if (!storedUser) return null;
  const decoded = token ? decodeToken(token) : null;
  return {
    ...storedUser,
    fullName: pickName(storedUser, decoded) ?? storedUser.fullName ?? null,
    role: pickRole(storedUser, decoded),
    profileImage: pickImage(storedUser, decoded),
  };
};

// Compute the initial user from localStorage so we don't trigger a cascading
// setState inside an effect just to bootstrap. We still flush the enriched
// shape back to storage once, after first paint.
const bootstrapUser = () => {
  try {
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (!rawUser || !token) return null;
    return enrichUser(JSON.parse(rawUser), token);
  } catch (e) {
    console.error('AuthContext bootstrap failed', e);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(bootstrapUser);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => logout());
  }, [logout]);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(next));
      return next;
    });
  }, []);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const data = await authService.login(credentials);
      const token = data?.token ?? localStorage.getItem(STORAGE_KEYS.TOKEN);
      const enriched = enrichUser(data.user ?? data, token);
      setUser(enriched);
      if (enriched) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(enriched));
      return { ...data, user: enriched };
    } finally {
      setLoading(false);
    }
  }, []);

  const googleLogin = useCallback(async (accessToken) => {
    setLoading(true);
    try {
      const data = await authService.googleLogin(accessToken);
      const enriched = enrichUser(data.user ?? data, data?.token);
      setUser(enriched);
      if (enriched) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(enriched));
      return { ...data, user: enriched };
    } finally {
      setLoading(false);
    }
  }, []);

  const hasRole = useCallback(
    (role) => {
      if (!user) return false;
      const wanted = Array.isArray(role) ? role.map(normalizeRole) : [normalizeRole(role)];
      return wanted.includes(user.role);
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, loading, login, googleLogin, logout, updateUser, hasRole }),
    [user, loading, login, googleLogin, logout, updateUser, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
