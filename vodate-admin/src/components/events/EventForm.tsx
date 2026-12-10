import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { FiLoader } from "react-icons/fi";
import { zodResolver } from "@hookform/resolvers/zod";
import { eventStatusLabels } from "../../lib/eventStatus";
import {
  EVENT_STATUSES,
  NO_CATEGORY,
  eventSchema,
  type EventFormValues,
} from "../../schemas/events";
import type { Category } from "../../types/categories";
import type { EventUpdate } from "../../types/events";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

type EventFormProps = {
  /** Sadece ilk render'da okunur; değişince formu sıfırlamak için `key` verin. */
  defaultValues: EventFormValues;
  categories: Category[];
  categoriesLoading: boolean;
  onSubmit: (values: EventUpdate) => void;
  isPending: boolean;
  /** Inputların üstünde gösterilecek salt okunur bilgiler. */
  info?: ReactNode;
};

export default function EventForm({
  defaultValues,
  categories,
  categoriesLoading,
  onSubmit,
  isPending,
  info,
}: EventFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    mode: "onTouched",
    defaultValues,
  });

  const submit = (values: EventFormValues) =>
    onSubmit({
      title: values.title || null,
      status: values.status,
      voting_open: values.voting_open,
      category_id:
        values.category_id === NO_CATEGORY ? null : Number(values.category_id),
    });

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col gap-4">
          {info}

          <Field id="event-title" label="Başlık" error={errors.title?.message}>
            <Input
              id="event-title"
              maxLength={200}
              aria-invalid={!!errors.title}
              {...register("title")}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="event-status" label="Durum" error={errors.status?.message}>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="event-status"
                      className="w-full"
                      aria-invalid={!!errors.status}
                      onBlur={field.onBlur}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {eventStatusLabels[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field
              id="event-category"
              label="Kategori"
              error={errors.category_id?.message}
            >
              <Controller
                control={control}
                name="category_id"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={categoriesLoading}
                  >
                    <SelectTrigger
                      id="event-category"
                      className="w-full"
                      aria-invalid={!!errors.category_id}
                      onBlur={field.onBlur}
                    >
                      <SelectValue
                        placeholder={categoriesLoading ? "Yükleniyor…" : undefined}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_CATEGORY}>Kategori yok</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={String(category.id)}>
                          {category.emoji && <span>{category.emoji}</span>}
                          {category.name}
                          {!category.is_active && (
                            <span className="text-muted-foreground">(pasif)</span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>

          <Controller
            control={control}
            name="voting_open"
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Switch
                  id="event-voting-open"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  onBlur={field.onBlur}
                />
                <Label htmlFor="event-voting-open">
                  Oylama {field.value ? "açık" : "kapalı"}
                </Label>
              </div>
            )}
          />
        </CardContent>
      </Card>

      <Button
        type="submit"
        className="h-12 w-full sm:w-auto sm:min-w-37.5 sm:self-end"
        disabled={isPending || !isDirty}
        aria-busy={isPending}
      >
        {isPending && <FiLoader className="size-4 animate-spin" />}
        Kaydet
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
