import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// Só deixa passar quem está logado; os demais vão para o login.
export function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Espera a restauração da sessão, para não mandar ao login por engano ao recarregar.
  if (loading) return <p>Carregando...</p>;

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

// Telas de login e cadastro: quem já está logado é redirecionado para a Home.
export function GuestRoute() {
  const { user, loading } = useAuth();

  if (loading) return <p>Carregando...</p>;

  return user ? <Navigate to="/home" replace /> : <Outlet />;
}