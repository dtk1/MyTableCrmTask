import { z } from "zod";

export const nomenclatureSchema = z.object({
  name: z.string().min(1, "Обязательное поле"),
  type: z.string().min(1, "Обязательное поле"),
  description_short: z.string().optional(),
  description_long: z.string().optional(),
  code: z.string().optional(),
  unit: z.coerce.number({ error: "Обязательное поле" }),
  category: z.coerce.number({ error: "Обязательное поле" }),
  cashback_type: z.string().optional(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
  seo_keywords: z.array(z.string()),
  global_category_id: z.coerce.number({ error: "Введите число" }).optional(),
  marketplace_price: z.coerce.number({ error: "Введите число" }).optional(),
  chatting_percent: z.coerce.number({ error: "Введите число" }).optional(),
  address: z.string().optional(),
  latitude: z.coerce.number({ error: "Введите число" }).optional(),
  longitude: z.coerce.number({ error: "Введите число" }).optional(),
});

export type NomenclatureFormValues = z.infer<typeof nomenclatureSchema>;
