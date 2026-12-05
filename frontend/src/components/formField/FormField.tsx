import type { ChangeEvent } from "react";
import styles from "./FormField.module.css";

interface FormFieldProps {
  label: string;
  name: string;
  value: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

// Campo de formulário com rótulo e mensagem de erro, usado nas telas de autenticação.
export function FormField({
  label,
  name,
  value,
  type = "text",
  placeholder,
  autoComplete,
  error,
  onChange,
}: FormFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={name} className={styles.label}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={onChange}
        className={`${styles.input} ${error ? styles.inputError : ""}`}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}