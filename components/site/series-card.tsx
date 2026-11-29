import Link from "next/link";
import { CoverImage } from "@/components/site/cover-image";
import { YoutubeImage } from "@/components/site/youtube-image";
import { formatDuration } from "@/lib/format";
import { youtubeThumbnailUrl } from "@/lib/youtube";

export function seriesCover(uploaded: string, youtubeId?: string) {
  return uploaded || youtubeThumbnailUrl(youtubeId ?? "");
}

function youtubeIdFromImage(image: string) {
  return image.match(/i\.ytimg\.com\/vi\/([A-Za-z0-9_-]{11})\//)?.[1] ?? "";
}

export function seriesDuration(lessons: { durationSeconds: number | null }[]) {
  if (lessons.length === 0) return "";
  const known = lessons.flatMap((lesson) => (lesson.durationSeconds == null ? [] : [lesson.durationSeconds]));
  if (known.length !== lessons.length) return "";
  return formatDuration(known.reduce((total, value) => total + value, 0));
}

export function SeriesCard({
  href,
  title,
  summary,
  category,
  count,
  duration,
  image,
}: {
  href: string;
  title: string;
  summary: string;
  category: string;
  count: number;
  duration: string;
  image: string;
}) {
  const posterId = youtubeIdFromImage(image);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_16px_40px_-28px_rgba(20,38,61,0.55)]">
      <div className="aspect-video bg-navy">
        {posterId ? <YoutubeImage id={posterId} quality="high" /> : <CoverImage src={image} />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {category ? <p className="text-sm text-gold-deep">{category}</p> : null}
        <h3 className="mt-2 font-serif text-2xl text-navy"><Link href={href}>{title}</Link></h3>
        {summary ? <p className="mt-3 line-clamp-3 flex-1 leading-7 text-muted">{summary}</p> : <div className="flex-1" />}
        <p className="mt-4 text-sm text-muted">{count === 1 ? "שיעור אחד זמין" : `${count} שיעורים זמינים`}{duration ? ` · ${duration}` : ""}</p>
        <Link href={href} className="mt-4 text-navy underline decoration-gold underline-offset-4">לצפייה בשיעורים</Link>
      </div>
    </article>
  );
}
