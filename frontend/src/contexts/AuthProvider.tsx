import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, tokenStorage } from "../services/api";
import type { User } from "../types/user";
import { AuthContext } from "./authContext";

interface LoginResponse {
  token: string;
  user: User;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Só há o que verificar se existe um token salvo.
  const [loading, setLoading] = useState(() => tokenStorage.get() !== null);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    setUser(await api<User>("/users/me"));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    tokenStorage.set(data.token);
    setUser(data.user);
  }, []);

  // Ao abrir o site: se há token salvo, restaura a sessão buscando o perfil.
  useEffect(() => {
    if (!tokenStorage.get()) return;

    refreshUser()
      .catch(logout)
      .finally(() => setLoading(false));
  }, [refreshUser, logout]);

  // O cliente da API dispara este evento quando o servidor recusa o token (401).
  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshUser }),
    [user, loading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}