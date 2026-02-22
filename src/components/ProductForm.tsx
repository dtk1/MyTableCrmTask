"use client";

import React from "react";
import { useProductForm } from "@/hooks/useProductForm";
import { ProductBasicInfo } from "@/components/product-form/ProductBasicInfo";
import { ProductDescription } from "@/components/product-form/ProductDescription";
import { ProductSeo } from "@/components/product-form/ProductSeo";
import { ProductLocation } from "@/components/product-form/ProductLocation";
import { ProductFormActions } from "@/components/product-form/ProductFormActions";

/**
 * Форма создания товара (номенклатуры) для TableCRM.
 * Состоит из блоков: основная информация, описание, SEO и маркетинг, локация.
 * Поддерживает генерацию полей через ИИ (Gemini) и валидацию перед отправкой.
 */
export function ProductForm(): React.ReactElement {
  const {
    form,
    loading,
    polishedKey,
    enrichProductDataFromName,
    polishDescriptionsWithAi,
    suggestCategoryWithAi,
    generateSeoWithAi,
    handleSubmit,
    onInvalid,
  } = useProductForm();

  const isSubmitting = form.formState.isSubmitting;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit, onInvalid)} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <ProductBasicInfo
          form={form}
          loadingGenerate={loading.generateFromName}
          loadingCategory={loading.suggestCategory}
          onGenerateFromName={enrichProductDataFromName}
          onSuggestCategory={suggestCategoryWithAi}
        />
        <ProductDescription
          form={form}
          loading={loading.polish}
          polishedKey={polishedKey}
          onPolishText={polishDescriptionsWithAi}
        />
        <ProductSeo
          form={form}
          loading={loading.generateSeo}
          onGenerateSeo={generateSeoWithAi}
        />
        <ProductLocation form={form} />
      </div>
      <ProductFormActions isSubmitting={isSubmitting} />
    </form>
  );
}
