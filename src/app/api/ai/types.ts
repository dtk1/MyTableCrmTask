/**
 * Типы запросов и ответов для универсального AI-эндпоинта /api/ai.
 */

export type AiRequestType = "generate" | "polish" | "category";

export interface AiGeneratePayload {
  name: string;
}

export interface AiPolishPayload {
  description_short?: string;
  description_long?: string;
}

export interface AiCategoryPayload {
  name: string;
}

export type AiPayload = AiGeneratePayload | AiPolishPayload | AiCategoryPayload;

export interface AiRequest {
  type: AiRequestType;
  payload: AiPayload;
}

export interface AiGenerateResponse {
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
}

export interface AiPolishResponse {
  description_short: string;
  description_long: string;
}

export interface AiCategoryResponse {
  categoryId: number;
}

export type AiSuccessResponse = AiGenerateResponse | AiPolishResponse | AiCategoryResponse;

export interface AiErrorDetail {
  fallback?: boolean;
  errorDetail?: string;
}

export type AiResponse = (AiSuccessResponse & AiErrorDetail) | { error: string };
