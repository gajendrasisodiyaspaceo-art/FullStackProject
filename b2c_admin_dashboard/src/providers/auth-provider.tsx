"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";
import { User, AdminLoginResponse } from "@/types/user";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
  clearTokens,
} from "@/lib/auth";
import apiClient from "@/lib/api-client";
import axios from "axios";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AdminLoginResponse>;
  verify2FA: (token: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => ({}),
  verify2FA: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/users/me");
      setUser(data.data);
    } catch {
      clearTokens();
      setUser(null);
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    const init = async () => {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        setIsLoading(false);
        return;
      }

      // Try to refresh the token
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
        const { data } = await axios.post(`${API_URL}/auth/refresh-token`, {
          refreshToken,
        });
        setAccessToken(data.data.accessToken);
        setRefreshToken(data.data.refreshToken);
        await fetchUser();
      } catch {
        clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, [fetchUser]);

  const login = useCallback(
    async (email: string, password: string): Promise<AdminLoginResponse> => {
      const { data } = await apiClient.post("/auth/admin/login", {
        email,
        password,
      });

      if (data.data.twoFactorRequired) {
        return {
          twoFactorRequired: true,
          twoFactorToken: data.data.twoFactorToken,
        };
      }

      setAccessToken(data.data.accessToken);
      setRefreshToken(data.data.refreshToken);
      setUser(data.data.user);
      return {};
    },
    []
  );

  const verify2FA = useCallback(
    async (token: string, code: string) => {
      const { data } = await apiClient.post("/auth/admin/verify-2fa", {
        twoFactorToken: token,
        code,
      });
      setAccessToken(data.data.accessToken);
      setRefreshToken(data.data.refreshToken);
      setUser(data.data.user);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        await apiClient.post("/auth/logout", { refreshToken });
      }
    } catch {
      // Ignore logout errors
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user && !!getAccessToken(),
        login,
        verify2FA,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
