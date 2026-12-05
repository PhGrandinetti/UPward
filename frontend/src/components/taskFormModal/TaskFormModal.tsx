import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ALLOWED_XP } from "../../constants/tasks";
import { api, ApiError } from "../../services/api";
import type { Task } from "../../types/task";
import { dateOnly } from "../../utils/dates";
import { getFieldErrors } from "../../utils/formErrors";
import { FormField } from "../formField/FormField.tsx";
import styles from "./TaskFormModal.module.css";

interface TaskFormModalProps {
  task: Task | null; // null = criar; com valor = editar
  onClose: () => void;
  onSaved: (task: Task) => void;
}

export function TaskFormModal({ task, onClose, onSaved }: TaskFormModalProps) {
  const [form, setForm] = useState({
    title: task?.title ?? "",
    description: task?.description ?? "",
    dueDate: task?.dueDate ? dateOnly(task.dueDate) : "",
    noDate: task ? task.dueDate === null : false,
    xp: task?.xp ?? ALLOWED_XP[0],
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Esc fecha o modal.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Serve para título, descrição e data: o campo é identificado pelo atributo name.
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Marcar "Sem data" limpa e desabilita o campo de data.
  function handleNoDateChange(event: ChangeEvent<HTMLInputElement>) {
    const checked = event.target.checked;
    setForm({ ...form, noDate: checked, dueDate: checked ? "" : form.dueDate });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");

    // RN05: o usuário define uma data válida ou marca "Sem data" explicitamente.
    // O regex também barra datas incompletas e anos com mais de 4 dígitos,
    // que o navegador deixa digitar.
    if (!form.noDate && !/^\d{4}-\d{2}-\d{2}$/.test(form.dueDate)) {
      setFieldErrors({ dueDate: "Informe uma data válida ou marque 'Sem data'" });
      return;
    }

    setSubmitting(true);
    const dueDate = form.noDate ? null : form.dueDate;

    try {
      // O XP só é enviado na criação: é imutável depois (RN07).
      const saved = task
        ? await api<Task>(`/tasks/${task.id}`, {
            method: "PUT",
            body: { title: form.title, description: form.description, dueDate },
          })
        : await api<Task>("/tasks", {
            method: "POST",
            body: {
              title: form.title,
              description: form.description,
              dueDate,
              xp: form.xp,
            },
          });

      onSaved(saved);
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(getFieldErrors(error));
        if (error.fieldErrors.length === 0) setFormError(error.message);
      } else {
        setFormError("Erro inesperado");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <h2 id="task-modal-title" className={styles.heading}>
          {task ? "Editar tarefa" : "Nova tarefa"}
        </h2>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <FormField
            label="Título"
            name="title"
            value={form.title}
            placeholder="Digite o título..."
            error={fieldErrors.title}
            onChange={handleChange}
          />

          <div className={styles.group}>
            <label htmlFor="description" className={styles.label}>
              Descrição
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              className={styles.textarea}
            />
            {fieldErrors.description && (
              <span className={styles.error}>{fieldErrors.description}</span>
            )}
          </div>

          <div className={styles.group}>
            <label htmlFor="dueDate" className={styles.label}>
              Data de vencimento
            </label>
            <div className={styles.dateRow}>
              <input
                id="dueDate"
                name="dueDate"
                type="date"
                value={form.dueDate}
                disabled={form.noDate}
                onChange={handleChange}
                className={styles.date}
              />
              <label className={styles.checkLabel}>
                <input type="checkbox" checked={form.noDate} onChange={handleNoDateChange} />
                Sem data
              </label>
            </div>
            {fieldErrors.dueDate && <span className={styles.error}>{fieldErrors.dueDate}</span>}
          </div>

          <fieldset className={styles.xpGroup}>
            <legend className={styles.label}>Recompensa de XP</legend>
            <div className={styles.xpOptions}>
              {ALLOWED_XP.map((value) => (
                <label key={value} className={styles.checkLabel}>
                  <input
                    type="radio"
                    name="xp"
                    checked={form.xp === value}
                    disabled={task !== null}
                    onChange={() => setForm({ ...form, xp: value })}
                  />
                  {value} XP
                </label>
              ))}
            </div>
            {task && <span className={styles.hint}>O XP não pode ser alterado depois da criação.</span>}
            {fieldErrors.xp && <span className={styles.error}>{fieldErrors.xp}</span>}
          </fieldset>

          {formError && <p className={styles.error}>{formError}</p>}

          <div className={styles.actions}>
            <button type="submit" className={styles.primary} disabled={submitting}>
              {submitting ? "Salvando..." : "Salvar tarefa"}
            </button>
            <button type="button" className={styles.secondary} onClick={onClose} disabled={submitting}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}