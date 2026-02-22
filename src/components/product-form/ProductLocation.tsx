"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { UseFormReturn } from "react-hook-form";
import type { ProductFormValues } from "@/lib/product-form-config";

interface ProductLocationProps {
  form: UseFormReturn<ProductFormValues>;
}

export function ProductLocation({ form }: ProductLocationProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Локация</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="address">Адрес</Label>
          <Input
            id="address"
            {...form.register("address")}
            placeholder="Улица, город, индекс"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="latitude">Широта</Label>
          <Input
            id="latitude"
            type="number"
            step="any"
            {...form.register("latitude")}
            placeholder="55.7711953"
            className={cn(
              form.formState.errors.latitude &&
                "border-red-500 focus-visible:ring-red-500 dark:border-red-400 dark:focus-visible:ring-red-400"
            )}
          />
          {form.formState.errors.latitude && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {form.formState.errors.latitude.message}
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="longitude">Долгота</Label>
          <Input
            id="longitude"
            type="number"
            step="any"
            {...form.register("longitude")}
            placeholder="49.1021179"
            className={cn(
              form.formState.errors.longitude &&
                "border-red-500 focus-visible:ring-red-500 dark:border-red-400 dark:focus-visible:ring-red-400"
            )}
          />
          {form.formState.errors.longitude && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {form.formState.errors.longitude.message}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
