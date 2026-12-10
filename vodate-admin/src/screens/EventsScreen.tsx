import { useNavigate, useSearchParams } from "react-router";
import { FiChevronLeft, FiChevronRight, FiLoader } from "react-icons/fi";
import { useEvents } from "../actions/events";
import { formatDateTime } from "../lib/format";
import { EVENTS_PAGE_SIZE } from "../services/events";
import { eventStatusBadgeVariants, eventStatusLabels } from "../lib/eventStatus";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export default function EventsScreen() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePage(searchParams.get("page"));
  const { data, isPending, isFetching, error } = useEvents(page);

  const total = data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / EVENTS_PAGE_SIZE));

  const goToPage = (next: number) => {
    setSearchParams(next === 1 ? {} : { page: String(next) });
  };

  return (
    <div className="mx-auto flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Olaylar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tüm olaylar, en yeniden eskiye.
        </p>
      </div>

      <Card>
        <CardContent>
          {isPending ? (
            <div className="flex justify-center py-10">
              <FiLoader className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <p className="py-10 text-center text-sm text-destructive">
              Olaylar yüklenemedi.
            </p>
          ) : data.items.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {total === 0 ? "Henüz olay yok." : "Bu sayfada olay yok."}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Başlık</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="w-28">Durum</TableHead>
                  <TableHead className="w-24">Oylama</TableHead>
                  <TableHead className="w-48">Oluşturulma</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((event) => (
                  <TableRow
                    key={event.id}
                    tabIndex={0}
                    className="cursor-pointer"
                    onClick={() => navigate(`/events/${event.id}`)}
                    onKeyDown={(keyEvent) => {
                      if (keyEvent.key === "Enter") {
                        navigate(`/events/${event.id}`);
                      }
                    }}
                  >
                      <TableCell className="max-w-md truncate font-medium">
                        {event.title ?? (
                          <span className="text-muted-foreground">Başlıksız</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {event.category?.name ?? (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={eventStatusBadgeVariants[event.status]}>
                          {eventStatusLabels[event.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {event.voting_open ? "Açık" : "Kapalı"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDateTime(event.created_at)}
                      </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {!isPending && !error && (
            <div className="mt-4 flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Toplam {total} olay · Sayfa {page} / {pageCount}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => goToPage(Math.min(page - 1, pageCount))}
                >
                  <FiChevronLeft className="size-4" />
                  Önceki
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pageCount || isFetching}
                  onClick={() => goToPage(page + 1)}
                >
                  Sonraki
                  <FiChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
