"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

// Loads data from the API when a page opens.
//
//   const { data, loading, error, reload } = useLoad((token) => api.getOrders(token));
//
// Pass `deps` (like the id from the URL) if the request should run again when they change.
export default function useLoad(loader, deps = []) {
  const { token, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Always call the latest version of the loader function.
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  const load = useCallback(async () => {
    try {
      setData(await loaderRef.current(token));
      setError("");
    } catch (err) {
      // 401 means the token is missing or expired, so log the user out.
      if (err.status === 401) logout();
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  const depsKey = JSON.stringify(deps);

  useEffect(() => {
    if (token) load();
  }, [token, load, depsKey]);

  return { data, loading, error, reload: load };
}
