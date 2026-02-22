/**
 * Хук формы создания товара: конфигурация react-hook-form, единое состояние загрузок,
 * вызовы AI и отправка в TableCRM с централизованной обработкой ошибок.
 */

import { useState, useCallback } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/components/ui/use-toast";
import {
  productFormSchema,
  productFormDefaultValues,
  type ProductFormValues,
} from "@/lib/product-form-config";
import {
  AI_ENDPOINT,
  API_FIELD_LABELS,
  CASHBACK_ENUM,
  DEFAULT_CATEGORY_ID,
  DEFAULT_UNIT_ID,
  TABLECRM_API_URL,
} from "@/lib/constants";
import type { CashbackType } from "@/lib/constants";
import { getRootErrorMessage, formatApiValidationErrors } from "@/lib/error-utils";
import type { NomenclatureFormValues } from "@/lib/nomenclature-schema";

/** id элементов полей формы для прокрутки к первой ошибке */
const FIELD_ERROR_IDS: Partial<Record<keyof ProductFormValues, string>> = {
  name: "name",
  type: "field-type",
  unit: "unit",
  category: "category",
  marketplace_price: "marketplace_price",
  chatting_percent: "chatting_percent",
  latitude: "latitude",
  longitude: "longitude",
};

/** Единый объект состояний загрузки для всех асинхронных действий. */
export interface ProductFormLoadingState {
  generateFromName: boolean;
  polish: boolean;
  suggestCategory: boolean;
  generateSeo: boolean;
}

const initialLoadingState: ProductFormLoadingState = {
  generateFromName: false,
  polish: false,
  suggestCategory: false,
  generateSeo: false,
};

function slugFromName(name: string): string {
  const s = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return s || `ART-${Date.now().toString(36).slice(-6).toUpperCase()}`;
}

export function useProductForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState<ProductFormLoadingState>(initialLoadingState);
  const [polishedKey, setPolishedKey] = useState(0);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as never,
    defaultValues: productFormDefaultValues,
    mode: "onChange",
  });

  const showError = useCallback(
    (title: string, error: unknown) => {
      toast({
        title,
        description: getRootErrorMessage(error),
        variant: "destructive",
      });
    },
    [toast]
  );

  const callAi = useCallback(
    async <T,>(type: "generate" | "polish" | "category", payload: object): Promise<{ data: T; fallback?: boolean }> => {
      const res = await fetch(AI_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, payload }),
      });
      if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
      const raw = await res.text();
      let data: T & { fallback?: boolean; errorDetail?: string };
      try {
        data = JSON.parse(raw) as T & { fallback?: boolean; errorDetail?: string };
      } catch {
        throw new Error("Ответ API не в формате JSON");
      }
      if (data.fallback && data.errorDetail) throw new Error(data.errorDetail);
      return { data, fallback: Boolean(data.fallback) };
    },
    []
  );

  const setLoadingKey = useCallback(<K extends keyof ProductFormLoadingState>(key: K, value: boolean) => {
    setLoading((prev) => ({ ...prev, [key]: value }));
  }, []);

  /** Текущее название товара: из состояния формы или из DOM (если форма не успела обновиться). */
  const getProductName = useCallback((): string => {
    let name = String((form.watch("name") ?? form.getValues("name")) ?? "").trim();
    if (!name && typeof document !== "undefined") {
      const el = document.getElementById("name") as HTMLInputElement | null;
      if (el?.value) {
        name = String(el.value).trim();
        form.setValue("name", name, { shouldValidate: true });
      }
    }
    return name;
  }, [form]);

  /** Заполняет только артикул (код) по названию товара (без SEO). */
  const enrichProductDataFromName = useCallback(() => {
    const name = getProductName();
    if (!name) {
      toast({ title: "Укажите название", description: "Введите название товара в поле «Название».", variant: "destructive" });
      return;
    }
    form.setValue("code", slugFromName(name), { shouldValidate: true });
    toast({ title: "Артикул сгенерирован", description: "Артикул заполнен по названию." });
  }, [form, toast, getProductName]);

  /** Улучшает краткое и длинное описание через ИИ. */
  const polishDescriptionsWithAi = useCallback(async () => {
    const description_short = (form.getValues("description_short") ?? "").trim();
    const description_long = (form.getValues("description_long") ?? "").trim();
    if (!description_short && !description_long) {
      toast({ title: "Нет текста", description: "Заполните краткое и/или длинное описание.", variant: "destructive" });
      return;
    }
    setLoadingKey("polish", true);
    try {
      const { data, fallback } = await callAi<{ description_short?: string; description_long?: string }>("polish", {
        description_short,
        description_long,
      });
      form.setValue("description_short", data.description_short ?? "", { shouldValidate: true });
      form.setValue("description_long", data.description_long ?? "", { shouldValidate: true });
      setPolishedKey((k) => k + 1);
      toast({
        title: fallback ? "Ошибка сети, использован шаблон" : "ИИ обработал ваш запрос",
        description: fallback ? "Тексты не изменены." : "Краткое и длинное описание улучшены.",
        variant: fallback ? "destructive" : "default",
      });
    } catch (e) {
      showError("Ошибка", e);
    } finally {
      setLoadingKey("polish", false);
    }
  }, [form, toast, callAi, setLoadingKey, showError]);

  /** Подбирает ID категории по названию через ИИ. */
  const suggestCategoryWithAi = useCallback(async () => {
    const name = getProductName();
    if (!name) {
      toast({ title: "Укажите название", description: "Введите название товара для подбора категории.", variant: "destructive" });
      return;
    }
    setLoadingKey("suggestCategory", true);
    try {
      const { data, fallback } = await callAi<{ categoryId?: number }>("category", { name });
      const id = Number(data.categoryId);
      form.setValue("category", Number.isFinite(id) ? id : 0, { shouldValidate: true });
      toast({
        title: fallback ? "Ошибка сети, использован шаблон" : "ИИ обработал ваш запрос",
        description: fallback ? `Категория: ${DEFAULT_CATEGORY_ID} (шаблон).` : `Подставлен ID категории: ${data.categoryId ?? 0}.`,
        variant: fallback ? "destructive" : "default",
      });
    } catch (e) {
      showError("Ошибка", e);
    } finally {
      setLoadingKey("suggestCategory", false);
    }
  }, [form, toast, callAi, setLoadingKey, showError, getProductName]);

  /** Генерирует только SEO по названию через ИИ. */
  const generateSeoWithAi = useCallback(async () => {
    const name = getProductName();
    if (!name) {
      toast({ title: "Укажите название", description: "Введите название товара для генерации SEO.", variant: "destructive" });
      return;
    }
    setLoadingKey("generateSeo", true);
    try {
      const { data, fallback } = await callAi<{ seo_title?: string; seo_description?: string; seo_keywords?: string }>("generate", { name });
      form.setValue("seo_title", data.seo_title ?? "", { shouldValidate: true });
      form.setValue("seo_description", data.seo_description ?? "", { shouldValidate: true });
      form.setValue("seo_keywords", data.seo_keywords ?? "", { shouldValidate: true });
      toast({
        title: fallback ? "Ошибка сети, использован шаблон" : "ИИ обработал ваш запрос",
        description: fallback ? "SEO заполнено шаблоном." : "SEO сгенерировано по названию.",
        variant: fallback ? "destructive" : "default",
      });
    } catch (e) {
      showError("Ошибка", e);
    } finally {
      setLoadingKey("generateSeo", false);
    }
  }, [form, toast, callAi, setLoadingKey, showError, getProductName]);

  /** Нормализация payload и отправка в TableCRM. Ошибки API показываются через toast. */
  const submitToTableCrm = useCallback(
    async (data: ProductFormValues) => {
      const seo_keywords = data.seo_keywords
        ? data.seo_keywords.split(",").map((k) => k.trim()).filter(Boolean)
        : [];
      const payload: NomenclatureFormValues = { ...data, seo_keywords };

      const rawUnit = payload.unit;
      const unitNum = Number(rawUnit);
      const useDefaultUnit = rawUnit === undefined || rawUnit === null || !Number.isFinite(unitNum) || unitNum === 0;
      payload.unit = useDefaultUnit ? DEFAULT_UNIT_ID : unitNum;
      if (useDefaultUnit && rawUnit != null) {
        toast({
          title: "Единица измерения",
          description: `Используется значение по умолчанию: ${DEFAULT_UNIT_ID} (шт).`,
          variant: "default",
        });
      }

      const rawCategory = payload.category;
      const categoryNum = Number(rawCategory);
      if (rawCategory == null || !Number.isFinite(categoryNum) || categoryNum < 1) {
        payload.category = DEFAULT_CATEGORY_ID;
      } else {
        payload.category = categoryNum;
      }

      const rawPrice = payload.marketplace_price;
      payload.marketplace_price =
        rawPrice != null && Number.isFinite(Number(rawPrice)) ? Number(rawPrice) : undefined;

      const rawGlobalCat = payload.global_category_id;
      if (rawGlobalCat == null || !Number.isFinite(Number(rawGlobalCat))) {
        payload.global_category_id = payload.category;
      } else {
        payload.global_category_id = Number(rawGlobalCat);
      }

      const rawCashback = payload.cashback_type;
      if (!rawCashback || !CASHBACK_ENUM.includes(rawCashback as CashbackType)) {
        payload.cashback_type = "no_cashback";
      }

      const rawChatting = payload.chatting_percent;
      if (rawChatting == null || !Number.isFinite(Number(rawChatting)) || Number(rawChatting) <= 0) {
        delete (payload as Record<string, unknown>).chatting_percent;
      } else {
        (payload as Record<string, unknown>).chatting_percent = Number(rawChatting);
      }

      const body = JSON.stringify([payload]);

      const res = await fetch(TABLECRM_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });

      if (res.ok) {
        form.reset(productFormDefaultValues);
        toast({ title: "Товар успешно создан!" });
        return;
      }

      const errorBody = await res.text();
      let errorMessage = `Код ${res.status}`;
      try {
        const parsed = JSON.parse(errorBody);
        const detail = parsed.detail ?? parsed;
        const formatted = Array.isArray(detail) ? formatApiValidationErrors(detail) : "";
        if (formatted) {
          errorMessage = `Исправьте данные: ${formatted}`;
        } else if (typeof parsed.detail === "string") {
          errorMessage = parsed.detail;
        } else if (parsed.message) {
          errorMessage = parsed.message;
        } else if (parsed.detail != null && typeof parsed.detail !== "object") {
          errorMessage = String(parsed.detail);
        } else if (parsed.detail) {
          errorMessage = JSON.stringify(parsed.detail);
        }
      } catch {
        if (errorBody) errorMessage = errorBody.slice(0, 200);
      }

      toast({ title: "Ошибка при создании", description: errorMessage, variant: "destructive" });
    },
    [form, toast]
  );

  const handleSubmit = useCallback(
    async (data: ProductFormValues) => {
      if (!(data.name ?? "").trim() && typeof document !== "undefined") {
        const el = document.getElementById("name") as HTMLInputElement | null;
        if (el?.value?.trim()) {
          data = { ...data, name: el.value.trim() };
        }
      }
      try {
        await submitToTableCrm(data);
      } catch (err) {
        showError("Ошибка при создании", err);
      }
    },
    [submitToTableCrm, showError]
  );

  const onInvalid = useCallback(
    (errors: FieldErrors<ProductFormValues>) => {
      const keys = Object.keys(errors) as (keyof ProductFormValues)[];
      const labels = keys
        .map((k) => API_FIELD_LABELS[k] ?? k)
        .filter(Boolean);
      const message = labels.length > 0
        ? `Заполните или исправьте: ${labels.join(", ")}`
        : "Заполните обязательные поля (название, тип и др.).";
      toast({ title: "Проверьте форму", description: message, variant: "destructive" });
      const firstKey = keys[0];
      const id = firstKey && FIELD_ERROR_IDS[firstKey];
      if (id && typeof document !== "undefined") {
        const el = document.getElementById(id);
        if (el) {
          setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
        }
      }
    },
    [toast]
  );

  return {
    form,
    loading,
    polishedKey,
    enrichProductDataFromName,
    polishDescriptionsWithAi,
    suggestCategoryWithAi,
    generateSeoWithAi,
    handleSubmit,
    onInvalid,
  };
}
