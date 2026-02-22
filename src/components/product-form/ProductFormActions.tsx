"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface ProductFormActionsProps {
  isSubmitting: boolean;
}

export function ProductFormActions({ isSubmitting }: ProductFormActionsProps) {
  return (
    <div className="flex justify-end">
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Отправка…
          </>
        ) : (
          "Создать товар"
        )}
      </Button>
    </div>
  );
}
