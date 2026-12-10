import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { FiLoader } from "react-icons/fi";
import { zodResolver } from "@hookform/resolvers/zod";
import { categorySchema, type CategoryFormValues } from "../../schemas/categories";
import type { CategoryUpdate } from "../../types/categories";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type CategoryFormProps = {
  /** Sadece ilk render'da okunur; değişince formu sıfırlamak için `key` verin. */
  defaultValues: CategoryFormValues;
  onSubmit: (values: CategoryUpdate) => void;
  isPending: boolean;
  submitLabel: string;
  /** Hiçbir alan değişmediyse buton pasif olsun (düzenleme ekranı için). */
  requireChanges?: boolean;
  /** Inputların üstünde gösterilecek salt okunur bilgiler. */
  info?: ReactNode;
};

export default function CategoryForm({
  defaultValues,
  onSubmit,
  isPending,
  submitLabel,
  requireChanges = false,
  info,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    mode: "onTouched",
    defaultValues,
  });

  const submit = (values: CategoryFormValues) =>
    onSubmit({
      name: values.name,
      slug: values.slug,
      description: values.description || null,
      emoji: values.emoji || null,
      position: values.position,
    });

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col gap-4">
          {info}

          <Field id="category-name" label="Ad" error={errors.name?.message}>
            <Input
              id="category-name"
              maxLength={50}
              aria-invalid={!!errors.name}
              {...register("name")}
            />
          </Field>

          <Field id="category-slug" label="Slug" error={errors.slug?.message}>
            <Input
              id="category-slug"
              maxLength={40}
              aria-invalid={!!errors.slug}
              {...register("slug")}
            />
          </Field>

          <Field
            id="category-description"
            label="Açıklama"
            error={errors.description?.message}
          >
            <Textarea id="category-description" {...register("description")} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="category-emoji" label="Emoji" error={errors.emoji?.message}>
              <Input id="category-emoji" {...register("emoji")} />
            </Field>

            <Field id="category-position" label="Sıra" error={errors.position?.message}>
              <Input
                id="category-position"
                type="number"
                min={0}
                step={1}
                aria-invalid={!!errors.position}
                {...register("position", { valueAsNumber: true })}
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Button
        type="submit"
        className="h-12 w-full sm:w-auto sm:min-w-37.5 sm:self-end"
        disabled={isPending || (requireChanges && !isDirty)}
        aria-busy={isPending}
      >
        {isPending && <FiLoader className="size-4 animate-spin" />}
        {submitLabel}
      </Button>
    </form>
  );
}

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
