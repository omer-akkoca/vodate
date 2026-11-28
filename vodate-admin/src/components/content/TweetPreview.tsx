import { FiExternalLink, FiInfo } from "react-icons/fi";
import { formatDateTime } from "../../lib/format";
import type {
  ContentEventStatus,
  FetchTweetResponse,
  TweetType,
} from "../../types/content";
import TweetMediaGrid from "./TweetMediaGrid";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const typeLabels: Record<TweetType, string> = {
  text: "Metin",
  photo: "Fotoğraf",
  video: "Video",
  mixed: "Karışık",
};

const statusLabels: Record<ContentEventStatus, string> = {
  fetched: "Kaydedilmedi",
  draft: "Taslak",
  published: "Yayında",
};

type TweetPreviewProps = Pick<
  FetchTweetResponse,
  "alreadyExisted" | "event" | "tweet" | "media"
>;

export default function TweetPreview({
  alreadyExisted,
  event,
  tweet,
  media,
}: TweetPreviewProps) {
  const initial = (tweet.author_name || tweet.author_username)
    .charAt(0)
    .toUpperCase();

  return (
    <div className="flex flex-col gap-3">
      {alreadyExisted && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400"
        >
          <FiInfo className="mt-0.5 size-4 shrink-0" />
          <span>Bu tweet daha önce eklenmiş, var olan taslak açıldı.</span>
        </div>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <Avatar className="size-10">
              {tweet.author_avatar && (
                <AvatarImage
                  src={tweet.author_avatar}
                  alt={tweet.author_name}
                />
              )}
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">
                <span className="font-semibold">{tweet.author_name}</span>{" "}
                <span className="text-muted-foreground">
                  @{tweet.author_username}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDateTime(tweet.tweeted_at)}
              </p>
            </div>

            <div className="flex shrink-0 gap-1.5">
              <Badge variant="outline">
                {typeLabels[tweet.type] ?? tweet.type}
              </Badge>
              <Badge
                variant={event.status === "published" ? "default" : "secondary"}
              >
                {statusLabels[event.status] ?? event.status}
              </Badge>
            </div>
          </div>

          {tweet.text && (
            <p className="text-sm wrap-break-word whitespace-pre-wrap">
              {tweet.text}
            </p>
          )}

          {media.length > 0 && <TweetMediaGrid media={media} />}

          <a
            href={tweet.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <FiExternalLink className="size-4" />
            X'te aç
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
