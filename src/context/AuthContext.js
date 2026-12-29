import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

const storedUser = () => {
  try {
    return localStorage.getItem('token') ? JSON.parse(localStorage.getItem('user')) : null;
  } catch (error) {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);
  const [favorites, setFavorites] = useState([]);
  const userId = user?.id;

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setFavorites([]);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await api('/auth/login', { method: 'POST', body: credentials });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  // Fill in the full profile and saved recipes after logging in or reloading.
  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    Promise.all([api('/user/profile'), api('/user/favorites')])
      .then(([profile, saved]) => {
        if (!current) return;
        setUser(profile);
        setFavorites(saved);
      })
      .catch((error) => {
        if (current && error.status === 401) logout();
      });
    return () => { current = false; };
  }, [userId, logout]);

  // Follow a login or logout in another tab.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === 'token') setUser(storedUser());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleFavorite = useCallback(async ({ id, title, image }) => {
    const recipeId = String(id);
    const saved = favorites.some((favorite) => favorite.recipeId === recipeId);
    await api(`/user/favorites/${encodeURIComponent(recipeId)}`, saved
      ? { method: 'DELETE' }
      : { method: 'POST', body: { title, image } });
    setFavorites((list) => saved
      ? list.filter((favorite) => favorite.recipeId !== recipeId)
      : [{ recipeId, title, image }, ...list]);
  }, [favorites]);

  const updateUser = useCallback((changes) => setUser((current) => ({ ...current, ...changes })), []);

  const value = useMemo(
    () => ({ user, favorites, login, logout, toggleFavorite, updateUser }),
    [user, favorites, login, logout, toggleFavorite, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
