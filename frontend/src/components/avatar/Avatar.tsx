import styles from "./Avatar.module.css";

interface AvatarProps {
  name: string;
  size?: number;
}

// Avatar com as iniciais do nome. Não há upload de foto no MVP.
export function Avatar({ name, size = 64 }: AvatarProps) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0] ?? "?";
  const last = parts[parts.length - 1] ?? "";

  // Nome composto: inicial do primeiro e do último. Nome único: duas primeiras letras.
  const initials = parts.length > 1 ? first[0] + last[0] : first.slice(0, 2);

  return (
    <div
      className={styles.avatar}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {initials.toUpperCase()}
    </div>
  );
}