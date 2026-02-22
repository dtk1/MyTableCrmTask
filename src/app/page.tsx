import { ProductForm } from "@/components/ProductForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-zinc-950">
      <main className="container mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Создание товара
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Заполните форму и отправьте данные.
          </p>
        </div>
        <ProductForm />
      </main>
    </div>
  );
}
