import React, { createContext, useContext, useEffect, useState } from "react";
import { getToken } from "../api/auth";
import { Log, setAuthToken } from "../utils/logger";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await getToken();
        if (res?.access_token) {
          setToken(res.access_token);
          setAuthToken(res.access_token);
          await Log("frontend", "info", "auth", "Authentication successful");
        } else {
          await Log("frontend", "error", "auth", "Authentication response missing access_token");
        }
      } catch (e) {
        console.error(e);
        await Log("frontend", "error", "auth", `Authentication failed: ${e.message}`);
      } finally {
        setReady(true);
      }
    };
    init();
  }, []);

  return (
    <AuthContext.Provider value={{ token, ready }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
