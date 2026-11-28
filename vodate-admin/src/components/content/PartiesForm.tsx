import type { ReactNode } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { FiLoader, FiPlus, FiX } from "react-icons/fi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSaveEventDraft } from "../../actions/content";
import { translateSaveDraftError } from "../../lib/contentErrors";
import { partiesSchema, type PartiesFormValues } from "../../schemas/content";
import type { ContentEvent, Side } from "../../types/content";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const MIN_ROWS_WITHOUT_DELETE = 2;
const emptyParty = { name: "", description: "" };

// Kayıtlı taraflar varsa onlarla başla; en az MIN_ROWS_WITHOUT_DELETE satır olsun.
function initialParties(sides: Side[] | undefined) {
  const parties = [...(sides ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((side) => ({ name: side.name, description: side.description ?? "" }));
  while (parties.length < MIN_ROWS_WITHOUT_DELETE) parties.push(emptyParty);
  return parties;
}

type PartiesFormProps = {
  event: ContentEvent;
  sides?: Side[];
  /** Taslağı kaydet butonu gösterilsin mi. */
  showSaveDraft: boolean;
  /** Taslak başarıyla kaydedilince çağrılır. */
  onSaved?: () => void;
  /** Taslağı kaydet butonunun yanında gösterilecek ek butonlar. */
  actions?: ReactNode;
  className?: string;
};

export default function PartiesForm({
  event,
  sides,
  showSaveDraft,
  onSaved,
  actions,
  className,
}: PartiesFormProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PartiesFormValues>({
    resolver: zodResolver(partiesSchema),
    mode: "onTouched",
    defaultValues: {
      event_id: event.id,
      title: event.title ?? "",
      summary: event.summary ?? "",
      parties: initialParties(sides),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "parties",
  });

  const canDelete = fields.length > MIN_ROWS_WITHOUT_DELETE;
  const saveDraft = useSaveEventDraft();

  const onSubmit = (values: PartiesFormValues) => {
    saveDraft.mutate(
      {
        eventId: values.event_id,
        title: values.title,
        summary: values.summary,
        sides: values.parties.map((party) => ({
          name: party.name,
          description: party.description ?? "",
        })),
      },
      {
        onSuccess: () => {
          onSaved?.();
          window.alert("Taslak kaydedildi.");
        },
        onError: (error) => window.alert(translateSaveDraftError(error)),
      },
    );
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className={cn("flex flex-col gap-4", className)}
    >
      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="event-id">Olay ID</Label>
            <Input id="event-id" readOnly {...register("event_id")} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="event-title">Başlık</Label>
            <Input id="event-title" {...register("title")} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="event-summary">Özet</Label>
            <Textarea id="event-summary" {...register("summary")} />
          </div>
        </CardContent>

        <CardHeader>
          <CardTitle>Taraflar</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {fields.map((field, index) => {
            const nameError = errors.parties?.[index]?.name;
            const nameId = `party-${field.id}-name`;
            const descriptionId = `party-${field.id}-description`;

            return (
              <div key={field.id} className="flex items-start gap-2">
                <span className="w-6 shrink-0 pt-7 text-sm text-muted-foreground">
                  {index + 1}.
                </span>

                <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={nameId}>Ad</Label>
                    <Input
                      id={nameId}
                      maxLength={100}
                      aria-invalid={!!nameError}
                      {...register(`parties.${index}.name`)}
                    />
                    {nameError && (
                      <p className="text-sm text-destructive">
                        {nameError.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={descriptionId}>Açıklama</Label>
                    <Input
                      id={descriptionId}
                      {...register(`parties.${index}.description`)}
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Tarafı sil"
                  className={cn("mt-5.5 shrink-0", !canDelete && "invisible")}
                  disabled={!canDelete}
                  onClick={() => remove(index)}
                >
                  <FiX className="size-4" />
                </Button>
              </div>
            );
          })}

          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() => append(emptyParty)}
          >
            <FiPlus className="size-4" />
            Taraf ekle
          </Button>
        </CardContent>
      </Card>

      {(showSaveDraft || actions) && (
        <div className="flex flex-col gap-2 sm:flex-row">
          {showSaveDraft && (
            <Button
              type="submit"
              className="h-12 w-full px-3.75 sm:w-auto sm:min-w-37.5"
              disabled={saveDraft.isPending}
              aria-busy={saveDraft.isPending}
            >
              {saveDraft.isPending && (
                <FiLoader className="size-4 animate-spin" />
              )}
              Taslağı kaydet
            </Button>
          )}
          {actions}
        </div>
      )}
    </form>
  );
}
