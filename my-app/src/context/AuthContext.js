"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const AuthContext = createContext(null);
const STORAGE_KEY = "shoply-auth";

// Keeps the logged-in user and token. They are saved in localStorage so a refresh keeps you logged in.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false); // false until localStorage has been read

  // Read the saved login once, after the page has loaded in the browser.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved?.token) {
        setToken(saved.token);
        setUser(saved.user);
      }
    } catch {
      // ignore broken saved data
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  function saveSession(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: data.token, user: data.user }));
    setToken(data.token);
    setUser(data.user);
  }

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  async function login(email, password) {
    const data = await api.login(email, password);
    saveSession(data);
    return data.user;
  }

  async function register(form) {
    await api.register(form);
    // The token from "register" has no role in it, so we log in again to get a complete one.
    return login(form.email, form.password);
  }

  return (
    <AuthContext.Provider value={{ user, token, ready, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
