import { Outlet } from "react-router-dom";
import { Sidebar } from "../components/sidebar/Sidebar.tsx";
import styles from "./AppLayout.module.css";

// Estrutura das telas autenticadas: barra superior, sidebar e a tela da rota atual.
export function AppLayout() {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>UPward</header>
      <Sidebar />
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}