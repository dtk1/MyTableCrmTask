/**
 * Сервис взаимодействия с Gemini API.
 * Вся логика промптов и fallback изолирована здесь (service pattern).
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  ALLOWED_CATEGORY_IDS,
  CATEGORY_LABELS,
  DEFAULT_CATEGORY_ID,
} from "@/lib/constants";
import type {
  AiGenerateResponse,
  AiPolishResponse,
  AiCategoryResponse,
} from "@/app/api/ai/types";
import type { AiPolishPayload, AiCategoryPayload } from "@/app/api/ai/types";

const MODEL = "gemma-3-4b-it";

export class GeminiService {
  private model: ReturnType<GoogleGenerativeAI["getGenerativeModel"]> | null = null;

  constructor(apiKey: string | undefined) {
    if (apiKey?.trim()) {
      this.model = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: MODEL });
    }
  }

  /** Вызов модели с одним промптом. Выбрасывает при отсутствии ключа или ошибке API. */
  async generateText(prompt: string): Promise<string> {
    if (!this.model) throw new Error("API key not configured");
    const result = await this.model.generateContent(prompt);
    const text = result.response.text?.()?.trim();
    if (!text) throw new Error("Empty model response");
    return text;
  }

  /** Генерация SEO по названию товара. */
  async runGenerate(productName: string): Promise<AiGenerateResponse> {
    const prompt = `По названию товара сгенерируй только SEO. Название: «${productName}».
Верни строго один JSON без markdown и комментариев с ключами: seo_title (до 60 символов), seo_description (до 160 символов), seo_keywords (ключи через запятую).`;
    const raw = await this.generateText(prompt);
    const parsed = this.parseJson<{ seo_title?: string; seo_description?: string; seo_keywords?: string }>(raw);
    return {
      seo_title: (parsed.seo_title ?? "").slice(0, 60) || productName,
      seo_description: (parsed.seo_description ?? "").slice(0, 160) || `Купить ${productName}.`,
      seo_keywords: parsed.seo_keywords ?? productName,
    };
  }

  /** Улучшение текстов описаний (причёска). */
  async runPolish(payload: AiPolishPayload): Promise<AiPolishResponse> {
    const short = (payload.description_short ?? "").trim();
    const long = (payload.description_long ?? "").trim();
    if (!short && !long) {
      return { description_short: "", description_long: "" };
    }
    const prompt = `Улучши оба текста для удобного чтения: исправь пунктуацию, абзацы, сохрани смысл и язык. Верни строго JSON с двумя ключами: description_short (краткое описание), description_long (длинное описание). Если какой-то текст пустой — верни для него пустую строку. Только JSON, без markdown.

Краткое описание:
${short || "(пусто)"}

Длинное описание:
${long || "(пусто)"}`;
    const raw = await this.generateText(prompt);
    const parsed = this.parseJson<{ description_short?: string; description_long?: string }>(raw);
    return {
      description_short: String(parsed.description_short ?? "").trim(),
      description_long: String(parsed.description_long ?? "").trim(),
    };
  }

  /** Подбор ID категории по названию из фиксированного списка. */
  async runCategory(payload: AiCategoryPayload): Promise<AiCategoryResponse> {
    const productName = (payload.name ?? "").trim() || "Товар";
    const categoryList = ALLOWED_CATEGORY_IDS.map((id) => `${id} — ${CATEGORY_LABELS[id] ?? "категория " + id}`).join("; ");
    const prompt = `По названию товара выбери ОДНУ подходящую категорию для интернет-магазина.

Доступные категории (верни только число — ID):
${categoryList}

Название товара: «${productName}».

Правила: верни строго одно число — ID той категории, которая лучше всего подходит товару. Если товар не подходит ни к одной или непонятно — верни ${DEFAULT_CATEGORY_ID}. Ответ: только цифры, без текста и без JSON.`;
    const raw = await this.generateText(prompt);
    const num = parseInt(raw.replace(/\D/g, ""), 10);
    const allowed = ALLOWED_CATEGORY_IDS as readonly number[];
    const categoryId: number = allowed.includes(num) ? num : DEFAULT_CATEGORY_ID;
    return { categoryId };
  }

  private parseJson<T>(raw: string): T {
    const cleaned = raw.replace(/^```json?\s*|\s*```$/g, "").trim();
    return JSON.parse(cleaned) as T;
  }
}

/** Fallback-ответы при ошибке Gemini (чтобы фронт не получал 500). */
export const geminiFallbacks = {
  generate: (): AiGenerateResponse => ({
    seo_title: "Товар",
    seo_description: "Описание товара для поисковых систем.",
    seo_keywords: "товар, купить",
  }),
  polish: (short: string, long: string): AiPolishResponse => ({
    description_short: short || "Краткое описание.",
    description_long: long || "Описание товара.",
  }),
  category: (): AiCategoryResponse => ({ categoryId: DEFAULT_CATEGORY_ID }),
};
