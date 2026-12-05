import { useState, type ChangeEvent, type FormEvent } from "react";
import { Avatar } from "../../components/avatar/Avatar";
import { FormField } from "../../components/formField/FormField";
import { useAuth } from "../../hooks/useAuth";
import { api, ApiError } from "../../services/api";
import type { User } from "../../types/user";
import { getFieldErrors } from "../../utils/formErrors";
import styles from "./Profile.module.css";

export function Profile() {
  const { user, refreshUser, logout } = useAuth();

  // Dados salvos no servidor: o formulário parte deles e "Cancelar" volta a eles.
  const saved = {
    name: user?.name ?? "",
    nickname: user?.nickname ?? "",
    email: user?.email ?? "",
  };

  const [form, setForm] = useState(saved);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Só habilita Salvar e Cancelar quando há alteração.
  const dirty =
    form.name !== saved.name ||
    form.nickname !== saved.nickname ||
    form.email !== saved.email;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setSuccess("");
  }

  function handleCancel() {
    setForm(saved);
    setFieldErrors({});
    setFormError("");
    setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const updated = await api<User>("/users/me", { method: "PUT", body: form });

      // Reflete no formulário o que o servidor gravou (ele normaliza o e-mail).
      setForm({
        name: updated.name,
        nickname: updated.nickname,
        email: updated.email,
      });
      await refreshUser(); // atualiza o nome e o nickname na sidebar
      setSuccess("Alterações salvas");
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(getFieldErrors(error));
        // 409 (e-mail ou nickname em uso) vem sem campo e aparece acima dos botões.
        if (error.fieldErrors.length === 0) setFormError(error.message);
      } else {
        setFormError("Erro inesperado");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Tem certeza? Sua conta, suas tarefas e seu progresso serão excluídos permanentemente.",
    );
    if (!confirmed) return;

    setDeleteError("");

    try {
      await api("/users/me", { method: "DELETE" });
      logout(); // limpa o token; a rota protegida redireciona para o login
    } catch (error) {
      setDeleteError(error instanceof ApiError ? error.message : "Erro inesperado");
    }
  }

  return (
    <div>
      <h1 className={styles.title}>Meu Perfil</h1>
      <p className={styles.subtitle}>Gerencie suas informações pessoais</p>

      <section className={styles.card}>
        <div className={styles.photo}>
          <Avatar name={saved.name} size={140} />
          {/* Sem upload de foto no MVP: o botão é só visual. */}
          <button type="button" className={styles.photoButton} disabled title="Em breve">
            Alterar foto
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <FormField
            label="Nome completo"
            name="name"
            value={form.name}
            autoComplete="name"
            error={fieldErrors.name}
            onChange={handleChange}
          />
          <FormField
            label="Nickname"
            name="nickname"
            value={form.nickname}
            autoComplete="username"
            error={fieldErrors.nickname}
            onChange={handleChange}
          />
          <FormField
            label="E-mail"
            name="email"
            type="email"
            value={form.email}
            autoComplete="email"
            error={fieldErrors.email}
            onChange={handleChange}
          />

          {formError && <p className={styles.error}>{formError}</p>}
          {success && <p className={styles.success}>{success}</p>}

          <div className={styles.actions}>
            <button type="submit" className={styles.primary} disabled={!dirty || submitting}>
              {submitting ? "Salvando..." : "Salvar alterações"}
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={handleCancel}
              disabled={!dirty || submitting}
            >
              Cancelar
            </button>
          </div>
        </form>
      </section>

      <section className={styles.danger}>
        <h2 className={styles.dangerTitle}>Zona de perigo</h2>
        <p className={styles.dangerText}>
          Ao excluir sua conta, todos os seus dados e progresso serão perdidos
          permanentemente.
        </p>
        {deleteError && <p className={styles.error}>{deleteError}</p>}
        <button type="button" className={styles.deleteButton} onClick={handleDelete}>
          Excluir conta
        </button>
      </section>
    </div>
  );
}