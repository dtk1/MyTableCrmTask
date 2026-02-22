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
import { Controller, type UseFormReturn } from "react-hook-form";
import { cn } from "@/lib/utils";
import { CASHBACK_OPTIONS, type CashbackType } from "@/lib/constants";
import type { ProductFormValues } from "@/lib/product-form-config";

interface ProductSeoProps {
  form: UseFormReturn<ProductFormValues>;
  loading: boolean;
  onGenerateSeo: () => void;
}

export function ProductSeo({ form, loading, onGenerateSeo }: ProductSeoProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>SEO и Маркетинг</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={onGenerateSeo} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Думаю…
            </>
          ) : (
            "Сгенерировать SEO"
          )}
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="seo_title">SEO название</Label>
          <Input id="seo_title" {...form.register("seo_title")} placeholder="SEO заголовок" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="seo_description">SEO описание</Label>
          <Input id="seo_description" {...form.register("seo_description")} placeholder="SEO описание" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="seo_keywords">SEO ключи (через запятую)</Label>
          <Input
            id="seo_keywords"
            {...form.register("seo_keywords")}
            placeholder="ключ1, ключ2, ключ3"
          />
        </div>
        <div className="grid gap-2">
          <Label>Тип кэшбэка</Label>
          <Controller
            name="cashback_type"
            control={form.control}
            render={({ field }) => (
              <Select
                value={field.value || "no_cashback"}
                onValueChange={(v) => field.onChange(v as CashbackType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите тип кэшбэка" />
                </SelectTrigger>
                <SelectContent>
                  {CASHBACK_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="chatting_percent">Процент чатинга</Label>
          <Input
            id="chatting_percent"
            type="number"
            {...form.register("chatting_percent")}
            placeholder="0"
            className={cn(
              form.formState.errors.chatting_percent &&
                "border-red-500 focus-visible:ring-red-500 dark:border-red-400 dark:focus-visible:ring-red-400"
            )}
          />
          {form.formState.errors.chatting_percent && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {form.formState.errors.chatting_percent.message}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
