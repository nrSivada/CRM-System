"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

// Route of your login page. Change this if your login page lives elsewhere.
const LOGIN_PATH = "/login";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "SALES";
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: AuthProviderProps) {
  const pathname = usePathname();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("crm_token");
    const storedUser = localStorage.getItem("crm_user");

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser) as AuthUser);
      } catch {
        localStorage.removeItem("crm_token");
        localStorage.removeItem("crm_user");
      }
    }

    setIsLoading(false);
  }, []);

  // Log out when the user lands on the login page (e.g. by clicking the
  // browser's back arrow after logging in). Only runs when the route changes,
  // so it doesn't interfere with the login itself.
  useEffect(() => {
    if (pathname === LOGIN_PATH) {
      localStorage.removeItem("crm_token");
      localStorage.removeItem("crm_user");

      setUser(null);
      setToken(null);
    }
  }, [pathname]);

  const setAuth = (user: AuthUser, token: string) => {
    localStorage.setItem("crm_token", token);
    localStorage.setItem("crm_user", JSON.stringify(user));

    setUser(user);
    setToken(token);
  };

  const logout = () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_user");

    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, setAuth, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}