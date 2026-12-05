import { useAuth } from "../../hooks/useAuth";

// Tela provisória: confirma a sessão e permite testar o logout.
export function Home() {
  const { user, logout } = useAuth();

  return (
    <main style={{ padding: 24 }}>
      <h1>Olá, {user?.name}!</h1>
      <p>
        XP: {user?.totalXp} | Coins: {user?.coins}
      </p>
      <button onClick={logout}>Sair</button>
    </main>
  );
}