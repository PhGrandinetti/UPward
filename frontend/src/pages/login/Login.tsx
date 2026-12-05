import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../components/authLayout/AuthLayout.tsx";
import { FormField } from "../../components/formField/FormField.tsx";
import { useAuth } from "../../hooks/useAuth";
import { ApiError } from "../../services/api";
import { getFieldErrors } from "../../utils/formErrors";
import styles from "../../styles/authForm.module.css";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Atualiza o campo que mudou, identificado pelo atributo name do input.
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // impede o recarregamento padrão do formulário
    setFieldErrors({});
    setFormError("");
    setSubmitting(true);

    try {
      await login(form.email, form.password);
      navigate("/home", { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(getFieldErrors(error));
        // Erros sem campo (ex.: credenciais inválidas) aparecem acima do botão.
        if (error.fieldErrors.length === 0) setFormError(error.message);
      } else {
        setFormError("Erro inesperado");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Bem-vindo de volta" subtitle="Entre para continuar sua jornada">
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <FormField
          label="E-mail"
          name="email"
          type="email"
          value={form.email}
          placeholder="Digite seu e-mail..."
          autoComplete="email"
          error={fieldErrors.email}
          onChange={handleChange}
        />
        <FormField
          label="Senha"
          name="password"
          type="password"
          value={form.password}
          placeholder="Digite sua senha..."
          autoComplete="current-password"
          error={fieldErrors.password}
          onChange={handleChange}
        />

        {formError && <p className={styles.formError}>{formError}</p>}

        <button type="submit" className={styles.button} disabled={submitting}>
          {submitting ? "Entrando..." : "Entrar"}
        </button>

        <p className={styles.footer}>
          Ainda não tem uma conta?
          <Link to="/register" className={styles.link}>
            Criar conta
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}