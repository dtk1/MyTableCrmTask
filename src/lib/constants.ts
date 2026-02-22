/**
 * Константы приложения: ID по умолчанию, URL API, опции форм.
 * Магические числа вынесены сюда для единой точки изменения.
 */

export const DEFAULT_UNIT_ID = 116;
export const DEFAULT_CATEGORY_ID = 116;

/** Допустимые ID категорий в TableCRM (для подбора через ИИ). */
export const ALLOWED_CATEGORY_IDS = [116, 123, 1050] as const;

/** Подписи категорий для промпта ИИ — по названию товара выбирается подходящая. Заполни под свои категории в TableCRM. */
export const CATEGORY_LABELS: Record<number, string> = {
  116: "Разное / Общая категория",
  123: "Вторая категория",
  1050: "Третья категория",
};

export const TABLECRM_API_URL =
  "https://app.tablecrm.com/api/v1/nomenclature/?token=af1874616430e04cfd4bce30035789907e899fc7c3a1a4bb27254828ff304a77";

export const AI_ENDPOINT = "/api/ai";

/** Допустимые значения cashback_type для API TableCRM. */
export const CASHBACK_ENUM = ["percent", "const", "no_cashback", "lcard_cashback"] as const;
export type CashbackType = (typeof CASHBACK_ENUM)[number];

export const CASHBACK_OPTIONS: { value: CashbackType; label: string }[] = [
  { value: "no_cashback", label: "Нет" },
  { value: "percent", label: "Процент" },
  { value: "const", label: "Фиксированный" },
  { value: "lcard_cashback", label: "LCard кэшбэк" },
];

export const TYPE_OPTIONS = [
  { value: "product", label: "Товар" },
  { value: "service", label: "Услуга" },
] as const;

/** Маппинг имён полей API на человекочитаемые подписи (для сообщений об ошибках). */
export const API_FIELD_LABELS: Record<string, string> = {
  chatting_percent: "Процент чатинга",
  unit: "Единица измерения",
  category: "Категория",
  global_category_id: "Глобальная категория",
  marketplace_price: "Цена на маркетплейсе",
  cashback_type: "Тип кэшбэка",
  name: "Название",
  type: "Тип",
  code: "Артикул",
  description_short: "Описание краткое",
  description_long: "Описание длинное",
  address: "Адрес",
  latitude: "Широта",
  longitude: "Долгота",
};
