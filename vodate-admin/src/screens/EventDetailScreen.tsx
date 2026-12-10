import { useParams } from "react-router";
import { FiLoader } from "react-icons/fi";
import { toast } from "sonner";
import { useCategories } from "../actions/categories";
import { useEvent, useUpdateEvent } from "../actions/events";
import BackLink from "../components/BackLink";
import EventForm from "../components/events/EventForm";
import { translateEventError } from "../lib/eventErrors";
import { eventStatusBadgeVariants, eventStatusLabels } from "../lib/eventStatus";
import { formatDateTime } from "../lib/format";
import { NO_CATEGORY, type EventFormValues } from "../schemas/events";
import type { EventDetail, EventUpdate } from "../types/events";
import { Badge } from "@/components/ui/badge";

function toFormValues(event: EventDetail): EventFormValues {
  return {
    title: event.title ?? "",
    status: event.status,
    voting_open: event.voting_open,
    category_id: event.category_id === null ? NO_CATEGORY : String(event.category_id),
  };
}

export default function EventDetailScreen() {
  const { id = "" } = useParams();
  const { data: event, isPending, error } = useEvent(id);

  if (!id || error) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <BackLink to="/events" label="Olaylar" />
        <p className="text-sm text-destructive">Olay bulunamadı.</p>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex justify-center py-10">
        <FiLoader className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return <EventEditor event={event} />;
}

function EventEditor({ event }: { event: EventDetail }) {
  const updateEvent = useUpdateEvent();
  const { data: categories, isPending: categoriesLoading } = useCategories();

  const onSubmit = (values: EventUpdate) => {
    updateEvent.mutate(
      { id: event.id, values },
      {
        onSuccess: () => toast.success("Olay güncellendi."),
        onError: (error) =>
          toast.error(
            translateEventError(error, "Olay kaydedilemedi. Lütfen tekrar deneyin."),
          ),
      },
    );
  };

  return (
    <div className="mx-auto flex flex-col gap-6">
      <BackLink to="/events" label="Olaylar" />

      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-2xl font-semibold">
            {event.title ?? "Başlıksız olay"}
          </h1>
          <Badge variant={eventStatusBadgeVariants[event.status]}>
            {eventStatusLabels[event.status]}
          </Badge>
        </div>
        {event.summary && (
          <p className="text-sm whitespace-pre-line text-muted-foreground">
            {event.summary}
          </p>
        )}
      </div>

      <EventForm
        // Kayıttan sonra sunucudaki güncel değerlerle formu yeniden kur.
        key={event.updated_at}
        defaultValues={toFormValues(event)}
        categories={categories ?? []}
        categoriesLoading={categoriesLoading}
        onSubmit={onSubmit}
        isPending={updateEvent.isPending}
        info={
          <div className="grid gap-4 sm:grid-cols-3">
            <ReadOnlyField
              label="Oluşturulma"
              value={formatDateTime(event.created_at)}
            />
            <ReadOnlyField
              label="Yayınlanma"
              value={event.published_at ? formatDateTime(event.published_at) : "—"}
            />
            <ReadOnlyField
              label="Oylama kapanışı"
              value={
                event.voting_closed_at ? formatDateTime(event.voting_closed_at) : "—"
              }
            />
          </div>
        }
      />
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm">{value}</span>
    </div>
  );
}
