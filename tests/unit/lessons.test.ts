import { describe, expect, it } from "vitest";
import { parseDuration } from "@/lib/format";
import { LESSON_SPEAKER, isLessonPublic, publicLessonCount, seriesSearchText } from "@/lib/lesson-rules";
import { duplicateIds, parseYoutubeUrl, youtubeEmbedUrl, youtubeThumbnailSources, youtubeThumbnailUrl, youtubeWatchUrl } from "@/lib/youtube";

describe("lesson series defaults", () => {
  it("keeps the speaker fixed and builds search text from the title and description", () => {
    expect(LESSON_SPEAKER).toBe("הרב חנן אפללו");
    expect(seriesSearchText("הלכה ורפואה", "סדרת בדיקה")).toEqual({
      seoTitle: "הלכה ורפואה",
      seoDescription: "סדרת בדיקה",
    });
  });
});

describe("youtube urls", () => {
  const id = "abcdefghijk";

  it("accepts the supported YouTube formats", () => {
    const urls = [
      `https://www.youtube.com/watch?v=${id}`,
      `https://youtube.com/watch?v=${id}&list=PLabcdefghijklmnop&t=42s`,
      `http://m.youtube.com/watch?v=${id}`,
      `https://music.youtube.com/watch?v=${id}`,
      `https://youtu.be/${id}`,
      `https://www.youtu.be/${id}?t=12`,
      `https://www.youtube.com/shorts/${id}`,
      `https://www.youtube.com/embed/${id}`,
      `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      `www.youtube.com/watch?v=${id}`,
      `youtu.be/${id}`,
      `https://youtu.be/${id}).`,
    ];
    for (const url of urls) {
      expect(parseYoutubeUrl(url)).toEqual({ ok: true, id });
    }
  });

  it("rejects other hosts, malformed ids, and active content", () => {
    const rejected = [
      "https://evil.example/watch?v=abcdefghijk",
      "https://youtube.com.evil.example/watch?v=abcdefghijk",
      "https://www.youtube.com/watch?v=short",
      "https://www.youtube.com/playlist?list=PLabcdefghijklmnop",
      "javascript:alert(1)",
      "data:text/html,hello",
      "https://www.youtube.com/watch?v=abcdefghijk\" onload=\"alert(1)",
      "https://user:pass@www.youtube.com/watch?v=abcdefghijk",
      "",
    ];
    for (const url of rejected) expect(parseYoutubeUrl(url).ok).toBe(false);
  });

  it("returns a Hebrew error for malformed urls instead of throwing", () => {
    const malformed = ["https://youtu.be/%", "https://youtu.be/%E0%A4%A", "https://www.youtube.com/watch?v=%", "not a url", "https://youtu.be/"];
    for (const url of malformed) {
      expect(() => parseYoutubeUrl(url)).not.toThrow();
      const parsed = parseYoutubeUrl(url);
      expect(parsed.ok).toBe(false);
      if (!parsed.ok) expect(parsed.message.length).toBeGreaterThan(0);
    }
    expect(youtubeThumbnailUrl(id)).toBe("https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg");
    expect(youtubeThumbnailUrl("bad")).toBe("");
    expect(youtubeThumbnailUrl(`${id}<script>`)).toBe("");
  });

  it("builds embeds only from a validated id", () => {
    expect(youtubeEmbedUrl(id)).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0&controls=1&fs=1&playsinline=1");
    expect(youtubeThumbnailSources(id)).toEqual([
      "https://i.ytimg.com/vi/abcdefghijk/maxresdefault.jpg",
      "https://i.ytimg.com/vi/abcdefghijk/sddefault.jpg",
      "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg",
    ]);
    expect(youtubeThumbnailSources(id, "compact")[0]).toContain("sddefault.jpg");
    expect(youtubeWatchUrl(id)).toBe("https://www.youtube.com/watch?v=abcdefghijk");
    expect(youtubeEmbedUrl("short")).toBeNull();
    expect(youtubeEmbedUrl(`${id}<script>`)).toBeNull();
    expect([...duplicateIds([id, "bbbbbbbbbbb", id])]).toEqual([id]);
  });
});

describe("lesson visibility", () => {
  it("keeps drafts and lessons inside a draft series private", () => {
    expect(isLessonPublic("DRAFT", "PUBLISHED")).toBe(false);
    expect(isLessonPublic("PUBLISHED", "DRAFT")).toBe(false);
    expect(isLessonPublic("PUBLISHED", "PUBLISHED")).toBe(true);
    expect(publicLessonCount("DRAFT", [{ status: "PUBLISHED" }, { status: "PUBLISHED" }])).toBe(0);
    expect(publicLessonCount("PUBLISHED", [{ status: "PUBLISHED" }, { status: "DRAFT" }])).toBe(1);
  });

  it("parses durations without inventing a value", () => {
    expect(parseDuration("")).toBeNull();
    expect(parseDuration("45:12")).toBe(2712);
    expect(parseDuration("1:02:03")).toBe(3723);
    expect(Number.isNaN(parseDuration("90:00"))).toBe(true);
    expect(Number.isNaN(parseDuration("abc"))).toBe(true);
  });
});
