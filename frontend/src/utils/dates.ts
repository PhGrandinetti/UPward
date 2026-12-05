// A API entrega datas como "AAAA-MM-DDT00:00:00.000Z". Como só o dia importa,
// usamos os 10 primeiros caracteres e nunca convertemos para Date (evita erro de fuso).

function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dateOnly(value: string): string {
  return value.slice(0, 10);
}

// Hoje no fuso do navegador. Não usar toISOString(): devolve UTC e, no Brasil,
// já viraria "amanhã" a partir das 21h.
export function todayString(): string {
  return toDateString(new Date());
}

// Soma (ou subtrai) dias a uma data "AAAA-MM-DD".
export function shiftDate(dateString: string, days: number): string {
  const [year, month, day] = dateString.split("-").map(Number);
  return toDateString(new Date(year, month - 1, day + days));
}

// "Hoje", "Amanhã" ou "DD/MM/AAAA".
export function formatDueDate(dueDate: string): string {
  const day = dateOnly(dueDate);
  const today = todayString();

  if (day === today) return "Hoje";
  if (day === shiftDate(today, 1)) return "Amanhã";

  const [year, month, dayOfMonth] = day.split("-");
  return `${dayOfMonth}/${month}/${year}`;
}