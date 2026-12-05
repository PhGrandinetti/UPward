import { useContext } from "react";
import { AuthContext } from "../contexts/authContext";

// Atalho para as telas acessarem o usuário logado e as ações de sessão.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }

  return context;
}