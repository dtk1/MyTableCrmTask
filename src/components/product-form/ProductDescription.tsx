"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UseFormReturn } from "react-hook-form";
import type { ProductFormValues } from "@/lib/product-form-config";

interface ProductDescriptionProps {
  form: UseFormReturn<ProductFormValues>;
  loading: boolean;
  polishedKey: number;
  onPolishText: () => void;
}

export function ProductDescription({ form, loading, polishedKey, onPolishText }: ProductDescriptionProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>Описание</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={onPolishText} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Думаю…
            </>
          ) : (
            "Причесать текст"
          )}
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="description_short">Описание краткое</Label>
          <Textarea
            key={`description_short_${polishedKey}`}
            id="description_short"
            {...form.register("description_short")}
            placeholder="Краткое описание"
            rows={3}
            className={cn(polishedKey > 0 && "animate-fadeIn")}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="description_long">Описание длинное</Label>
          <Textarea
            key={`description_long_${polishedKey}`}
            id="description_long"
            {...form.register("description_long")}
            placeholder="Подробное описание"
            rows={5}
            className={cn(polishedKey > 0 && "animate-fadeIn")}
          />
        </div>
      </CardContent>
    </Card>
  );
}
