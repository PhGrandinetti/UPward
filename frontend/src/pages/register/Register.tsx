import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../components/authLayout/AuthLayout.tsx";
import { FormField } from "../../components/formField/FormField.tsx";
import { useAuth } from "../../hooks/useAuth";
import { api, ApiError } from "../../services/api";
import { getFieldErrors } from "../../utils/formErrors";
import styles from "../../styles/authForm.module.css";

export function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", nickname: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setSubmitting(true);

    try {
      await api("/auth/register", { method: "POST", body: form });
      // Depois de criar a conta, já entra com as mesmas credenciais.
      await login(form.email, form.password);
      navigate("/home", { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(getFieldErrors(error));
        // 409 (e-mail ou nickname em uso) vem sem campo e aparece acima do botão.
        if (error.fieldErrors.length === 0) setFormError(error.message);
      } else {
        setFormError("Erro inesperado");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Criar conta" subtitle="Comece a organizar suas atividades">
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <FormField
          label="Nome completo"
          name="name"
          value={form.name}
          placeholder="Digite seu nome..."
          autoComplete="name"
          error={fieldErrors.name}
          onChange={handleChange}
        />
        <FormField
          label="Nickname"
          name="nickname"
          value={form.nickname}
          placeholder="Digite seu nickname..."
          autoComplete="username"
          error={fieldErrors.nickname}
          onChange={handleChange}
        />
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
          autoComplete="new-password"
          error={fieldErrors.password}
          onChange={handleChange}
        />

        {formError && <p className={styles.formError}>{formError}</p>}

        <button type="submit" className={styles.button} disabled={submitting}>
          {submitting ? "Criando conta..." : "Criar conta"}
        </button>

        <p className={styles.footer}>
          Já possui uma conta?
          <Link to="/login" className={styles.link}>
            Entrar
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}