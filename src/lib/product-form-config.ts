/**
 * Конфигурация формы товара: схема валидации (Zod) и значения по умолчанию.
 * Вынесено из компонента для переиспользования и тестов.
 */

import { z } from "zod";
import { nomenclatureSchema } from "@/lib/nomenclature-schema";
import { CASHBACK_ENUM, DEFAULT_UNIT_ID } from "@/lib/constants";

const productFormSchema = nomenclatureSchema.extend({
  seo_keywords: z.string().optional(),
  cashback_type: z.enum(CASHBACK_ENUM).optional().default("no_cashback"),
  unit: z.coerce
    .number({ message: "Обязательное поле" })
    .min(1, "Укажите единицу измерения (например 116 — шт)"),
  chatting_percent: z.preprocess(
    (v) => (v === "" || v === undefined || (typeof v === "number" && Number.isNaN(v)) ? undefined : Number(v)),
    z.number().positive("Процент чатинга: должно быть больше 0").optional()
  ),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const productFormDefaultValues: ProductFormValues = {
  name: "",
  type: "",
  description_short: "",
  description_long: "",
  code: "",
  unit: DEFAULT_UNIT_ID,
  category: 0,
  cashback_type: "no_cashback",
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  marketplace_price: undefined,
  chatting_percent: undefined,
  address: "",
  latitude: undefined,
  longitude: undefined,
};

export { productFormSchema };
