import { useState } from "react";
import { useForm } from "react-hook-form";
import { FiLoader } from "react-icons/fi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFetchTweet, usePublishTweet } from "../actions/content";
import PartiesForm from "../components/content/PartiesForm";
import TweetPreview from "../components/content/TweetPreview";
import {
  translateFetchTweetError,
  translatePublishTweetError,
} from "../lib/contentErrors";
import {
  fetchTweetSchema,
  type FetchTweetFormValues,
} from "../schemas/content";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export default function AddContentScreen() {
  const fetchTweet = useFetchTweet();
  const publishTweet = usePublishTweet();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FetchTweetFormValues>({
    resolver: zodResolver(fetchTweetSchema),
    defaultValues: { url: "" },
  });

  const formDisabled = fetchTweet.isPending || publishTweet.isPending;

  const onSubmit = ({ url }: FetchTweetFormValues) => {
    publishTweet.reset();
    fetchTweet.mutate(url, {
      onError: (error) => window.alert(translateFetchTweetError(error)),
    });
  };

  // save_event_draft olayı geri döndürmediği için, bu oturumda taslağı
  // kaydedilen olayın durumunu elle "draft" yapıyoruz.
  const [savedEventId, setSavedEventId] = useState<string | null>(null);

  const fetchedEvent = publishTweet.data?.event ?? fetchTweet.data?.event;
  const event =
    fetchedEvent?.status === "fetched" && savedEventId === fetchedEvent.id
      ? { ...fetchedEvent, status: "draft" as const }
      : fetchedEvent;

  const showSaveDraft = event?.status === "fetched";
  const showPublish = event?.status === "draft";

  const onPublish = () => {
    if (!event) return;
    publishTweet.mutate(event.id, {
      onSuccess: ({ alreadyPublished }) =>
        window.alert(
          alreadyPublished ? "Bu olay zaten yayındaydı." : "Yayınlandı.",
        ),
      onError: (error) => window.alert(translatePublishTweetError(error)),
    });
  };

  return (
    <div className="mx-auto">
      <h1 className="text-2xl font-semibold">İçerik Ekle</h1>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-1.5"
      >
        <div className="flex gap-2">
          <Input
            type="url"
            placeholder="https://x.com/kullanici/status/..."
            aria-label="Tweet linki"
            aria-invalid={!!errors.url}
            disabled={formDisabled}
            className="flex-1"
            {...register("url")}
          />
          <Button type="submit" className="w-28" disabled={formDisabled}>
            Getir
          </Button>
        </div>
        {errors.url && (
          <p className="text-sm text-destructive">{errors.url.message}</p>
        )}
      </form>

      <Separator className="my-6" />

      <div>
        {fetchTweet.isPending ? (
          <div
            role="status"
            aria-label="Yükleniyor"
            className="flex justify-center py-16"
          >
            <FiLoader className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          fetchTweet.data &&
          event && (
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
              <div className="w-full md:max-w-lg md:shrink-0">
                <TweetPreview {...fetchTweet.data} event={event} />
              </div>
              <PartiesForm
                key={event.id}
                event={event}
                sides={fetchTweet.data.sides}
                showSaveDraft={showSaveDraft}
                onSaved={() => setSavedEventId(event.id)}
                actions={
                  showPublish && (
                    <Button
                      type="button"
                      className="h-12 w-full bg-emerald-600 px-3.75 text-white hover:bg-emerald-600/80 sm:w-auto sm:min-w-37.5"
                      disabled={publishTweet.isPending}
                      aria-busy={publishTweet.isPending}
                      onClick={onPublish}
                    >
                      {publishTweet.isPending && (
                        <FiLoader className="size-4 animate-spin" />
                      )}
                      Yayınla
                    </Button>
                  )
                }
                className="min-w-0 flex-1"
              />
            </div>
          )
        )}
      </div>
    </div>
  );
}
