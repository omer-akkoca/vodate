import type { CSSProperties } from "react";
import type { TweetMedia } from "../../types/content";
import { cn } from "@/lib/utils";

type TweetMediaGridProps = {
  media: TweetMedia[];
};

function MediaItem({ item }: { item: TweetMedia }) {
  const className = "size-full object-cover";

  if (item.type === "gif") {
    return (
      <video
        src={item.original_url}
        className={className}
        autoPlay
        loop
        muted
        playsInline
      />
    );
  }

  if (item.type === "video") {
    return (
      <video
        src={item.original_url}
        poster={item.original_thumbnail_url ?? undefined}
        className={className}
        controls
      />
    );
  }

  return (
    <img src={item.original_url} alt="" loading="lazy" className={className} />
  );
}

function boxStyle(item: TweetMedia): CSSProperties | undefined {
  if (!item.width || !item.height) return undefined;
  return { aspectRatio: `${item.width} / ${item.height}` };
}

export default function TweetMediaGrid({ media }: TweetMediaGridProps) {
  const sorted = [...media].sort((a, b) => a.position - b.position);
  const single = sorted.length === 1;

  return (
    <div
      className={cn("grid w-full items-start gap-1", !single && "grid-cols-2")}
    >
      {sorted.map((item) => (
        <div
          key={item.position}
          className="w-full overflow-hidden rounded-lg bg-muted"
          style={boxStyle(item)}
        >
          <MediaItem item={item} />
        </div>
      ))}
    </div>
  );
}
