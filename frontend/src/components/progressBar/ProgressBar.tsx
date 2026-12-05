import styles from "./ProgressBar.module.css";

interface ProgressBarProps {
  percent: number; // 0 a 100
  label: string; // descrição para leitores de tela
}

export function ProgressBar({ percent, label }: ProgressBarProps) {
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}