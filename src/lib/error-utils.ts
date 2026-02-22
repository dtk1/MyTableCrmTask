/**
 * Утилиты для обработки ошибок: извлечение корневой причины и форматирование
 * ошибок валидации API в понятные пользователю сообщения.
 */

import { API_FIELD_LABELS } from "@/lib/constants";

/**
 * Извлекает корневую (исходную) ошибку из цепочки cause.
 * Используется, когда ошибки оборачиваются (например, fetch -> Error с cause).
 */
export function getRootErrorMessage(error: unknown): string {
  let e: unknown = error;
  while (e !== null && e !== undefined && typeof e === "object" && "cause" in e) {
    e = (e as { cause?: unknown }).cause;
  }
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return String(error ?? "Неизвестная ошибка");
}

interface ValidationErrorItem {
  loc?: unknown[];
  msg?: string;
  ctx?: Record<string, unknown>;
}

/**
 * Преобразует массив ошибок валидации API (Pydantic-style) в одну строку
 * с человекочитаемыми названиями полей и сообщениями на русском.
 */
export function formatApiValidationErrors(detail: unknown, fieldLabels: Record<string, string> = API_FIELD_LABELS): string {
  if (!Array.isArray(detail)) return "";
  const lines = (detail as ValidationErrorItem[])
    .filter((item) => item && typeof item === "object" && "loc" in item && "msg" in item)
    .map((item) => {
      const loc = item.loc;
      const fieldKey = Array.isArray(loc) ? loc[loc.length - 1] : null;
      const label = fieldKey && typeof fieldKey === "string" ? fieldLabels[fieldKey] ?? fieldKey : "Поле";
      let msg = item.msg ?? "";
      if (msg.includes("greater than 0") || item.ctx?.limit_value === 0) {
        msg = "должно быть больше 0";
      } else if (msg.includes("not a valid enumeration")) {
        msg = "выберите значение из списка";
      } else if (msg.includes("ensure this value")) {
        msg = msg.replace(/^ensure this value is /i, "здесь нужно: ");
      }
      return `${label}: ${msg}`;
    });
  return lines.length ? lines.join(". ") : "";
}
