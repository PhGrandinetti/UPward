import { createContext } from "react";
import type { User } from "../types/user";

export interface AuthContextValue {
  user: User | null;
  loading: boolean; // true enquanto verifica o token salvo ao abrir o site
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>; // rebusca o perfil (XP, coins) no servidor
}

export const AuthContext = createContext<AuthContextValue | null>(null);