"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { Controller } from "react-hook-form";
import { cn } from "@/lib/utils";
import { TYPE_OPTIONS } from "@/lib/constants";
import type { UseFormReturn } from "react-hook-form";
import type { ProductFormValues } from "@/lib/product-form-config";

interface ProductBasicInfoProps {
  form: UseFormReturn<ProductFormValues>;
  loadingGenerate: boolean;
  loadingCategory: boolean;
  onGenerateFromName: () => void;
  onSuggestCategory: () => void;
}

export function ProductBasicInfo({
  form,
  loadingGenerate,
  loadingCategory,
  onGenerateFromName,
  onSuggestCategory,
}: ProductBasicInfoProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>Основная информация</CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onGenerateFromName}
          disabled={loadingGenerate}
        >
          {loadingGenerate ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Думаю…
            </>
          ) : (
            "Сгенерировать артикул из названия"
          )}
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="name">Название</Label>
          <Controller
            name="name"
            control={form.control}
            render={({ field }) => (
              <Input
                id="name"
                {...field}
                placeholder="Название товара"
                className={cn(
                  form.formState.errors.name &&
                    "border-red-500 focus-visible:ring-red-500 dark:border-red-400 dark:focus-visible:ring-red-400"
                )}
              />
            )}
          />
          {form.formState.errors.name && (
            <p className="text-sm text-red-600 dark:text-red-400">{form.formState.errors.name.message}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label>Тип</Label>
          <Controller
            name="type"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value ?? ""} onValueChange={field.onChange}>
                <SelectTrigger
                  id="field-type"
                  className={cn(
                    form.formState.errors.type &&
                      "border-red-500 ring-red-500 dark:border-red-400 dark:ring-red-400"
                  )}
                >
                  <SelectValue placeholder="Выберите тип" />
                </SelectTrigger>
                <SelectContent>
                  {TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.type && (
            <p className="text-sm text-red-600 dark:text-red-400">{form.formState.errors.type.message}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="code">Код товара (Артикул)</Label>
          <Input id="code" {...form.register("code")} placeholder="Артикул" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="marketplace_price">Цена на маркетплейсе</Label>
          <Input
            id="marketplace_price"
            type="number"
            {...form.register("marketplace_price")}
            placeholder="0"
            className={cn(
              form.formState.errors.marketplace_price &&
                "border-red-500 focus-visible:ring-red-500 dark:border-red-400 dark:focus-visible:ring-red-400"
            )}
          />
          {form.formState.errors.marketplace_price && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {form.formState.errors.marketplace_price.message}
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="unit">Единица измерения (ID)</Label>
          <Input
            id="unit"
            type="number"
            {...form.register("unit")}
            placeholder="0"
            className={cn(
              form.formState.errors.unit &&
                "border-red-500 focus-visible:ring-red-500 dark:border-red-400 dark:focus-visible:ring-red-400"
            )}
          />
          {form.formState.errors.unit && (
            <p className="text-sm text-red-600 dark:text-red-400">{form.formState.errors.unit.message}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="category">Категория (ID)</Label>
          <div className="flex gap-2">
            <Input
              id="category"
              type="number"
              {...form.register("category")}
              placeholder="0"
              className={cn(
                "flex-1",
                form.formState.errors.category &&
                  "border-red-500 focus-visible:ring-red-500 dark:border-red-400 dark:focus-visible:ring-red-400"
              )}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onSuggestCategory}
              disabled={loadingCategory}
            >
              {loadingCategory ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Думаю…
                </>
              ) : (
                "Подобрать категорию"
              )}
            </Button>
          </div>
          {form.formState.errors.category && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {form.formState.errors.category.message}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
