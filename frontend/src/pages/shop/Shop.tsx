import { Coins } from "lucide-react";
import { SHOP_ITEMS } from "../../constants/shopItems";
import { useAuth } from "../../hooks/useAuth";
import styles from "./Shop.module.css";

export function Shop() {
  const { user } = useAuth();

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Loja de Recompensas</h1>
          <p className={styles.subtitle}>Conheça as recompensas disponíveis</p>
        </div>

        {/* Saldo vindo do contexto de autenticação, atualizado ao concluir tarefas. */}
        <section className={styles.balance}>
          <Coins size={32} />
          <div className={styles.balanceText}>
            <span className={styles.balanceLabel}>Coins disponíveis</span>
            <strong className={styles.balanceValue}>{user?.coins ?? 0} Coins</strong>
          </div>
        </section>
      </div>

      <ul className={styles.grid}>
        {SHOP_ITEMS.map(({ id, title, description, price, icon: Icon }) => (
          <li key={id} className={styles.card}>
            <div className={styles.illustration}>
              <Icon size={36} />
            </div>

            <h2 className={styles.itemTitle}>{title}</h2>
            <p className={styles.description}>{description}</p>

            <p className={styles.price}>
              <Coins size={18} />
              {price} Coins
            </p>

            {/* Sem compra no MVP: o botão existe só para indicar que o item é ilustrativo. */}
            <button type="button" className={styles.badge} disabled>
              Recompensa ilustrativa
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}