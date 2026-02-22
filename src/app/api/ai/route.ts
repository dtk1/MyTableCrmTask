/**
 * Универсальный AI-эндпоинт: generate (SEO), polish (описания), category (подбор категории).
 * Вся работа с Gemini вынесена в GeminiService.
 */

import { NextResponse } from "next/server";
import { GeminiService, geminiFallbacks } from "@/lib/gemini-service";
import type {
  AiRequestType,
  AiRequest,
  AiGeneratePayload,
  AiPolishPayload,
  AiCategoryPayload,
} from "./types";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
} as const;

function jsonResponse(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: JSON_HEADERS });
}

function getRootMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  if (/429|quota|Too Many Requests|limit:\s*0/i.test(raw)) {
    return "Превышена квота Gemini API. Используются шаблоны. Попробуйте позже или проверьте квоты: https://ai.google.dev/gemini-api/docs/rate-limits";
  }
  return raw;
}

export async function POST(request: Request) {
  let type: AiRequestType;
  let payload: AiRequest["payload"];

  try {
    const body = (await request.json()) as Partial<AiRequest>;
    type = body?.type as AiRequestType;
    payload = body?.payload ?? {};
    if (!type || !["generate", "polish", "category"].includes(type)) {
      return jsonResponse(
        { error: "Неверный type: ожидается generate, polish или category" },
        400
      );
    }
  } catch {
    return jsonResponse({ error: "Невалидный JSON в теле запроса" }, 400);
  }

  const gemini = new GeminiService(process.env.GEMINI_API_KEY);

  try {
    if (type === "generate") {
      const { name } = payload as AiGeneratePayload;
      const productName = (name ?? "").trim() || "Товар";
      const data = await gemini.runGenerate(productName);
      return jsonResponse(data);
    }

    if (type === "polish") {
      const data = await gemini.runPolish(payload as AiPolishPayload);
      return jsonResponse(data);
    }

    if (type === "category") {
      const data = await gemini.runCategory(payload as AiCategoryPayload);
      return jsonResponse(data);
    }

    return jsonResponse({ error: "Unknown type" }, 400);
  } catch (err) {
    const rootMessage = getRootMessage(err);
    if (type === "generate") {
      return jsonResponse({ ...geminiFallbacks.generate(), fallback: true, errorDetail: rootMessage });
    }
    if (type === "polish") {
      const { description_short = "", description_long = "" } = (payload ?? {}) as AiPolishPayload;
      return jsonResponse({
        ...geminiFallbacks.polish(description_short ?? "", description_long ?? ""),
        fallback: true,
        errorDetail: rootMessage,
      });
    }
    if (type === "category") {
      return jsonResponse({
        ...geminiFallbacks.category(),
        fallback: true,
        errorDetail: rootMessage,
      });
    }
    return jsonResponse({ ...geminiFallbacks.generate(), fallback: true, errorDetail: rootMessage });
  }
}
