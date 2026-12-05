import {
  House,
  ListChecks,
  LogOut,
  ShoppingCart,
  User,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Avatar } from "../avatar/Avatar.tsx";
import styles from "./Sidebar.module.css";

const links: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/home", label: "Home", icon: House },
  { to: "/tasks", label: "Tasks", icon: ListChecks },
  { to: "/shop", label: "Shop", icon: ShoppingCart },
  { to: "/profile", label: "Profile", icon: User },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.user}>
        <Avatar name={user?.name ?? ""} size={140} />
        <span className={styles.nickname}>{user?.nickname}</span>
        {user && (
          <span className={styles.level}>Nível {user.progress.level}</span>
        )}
      </div>

      <nav className={styles.nav}>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ""}`
            }
          >
            <Icon size={24} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Encerrar sessão (RF03): apaga o token; a rota protegida leva ao login. */}
      <button type="button" className={styles.logout} onClick={logout}>
        <LogOut size={24} />
        Sair
      </button>
    </aside>
  );
}
