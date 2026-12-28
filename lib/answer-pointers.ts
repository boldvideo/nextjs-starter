import "server-only";

import { thumbnailUrl, type Video } from "@boldvideo/bold-js";
import type { TenantContext } from "@/lib/get-tenant-context";

/** A video Bold links to under an answer ("this also covers it"). */
export interface AnswerPointer {
  videoId: string;
  slug?: string;
  title: string;
  time: number;
  still?: string;
}

/**
 * Bold's ChatPointer as bold-js 2.5 hands it over: camelized, but untyped
 * (the SDK passes the field through without declaring it).
 */
interface RawPointer {
  videoId?: string;
  title?: string | null;
  moments?: { timestamp?: number }[];
}

/** Video lookups shared by the pointers of one request. */
export type PointerLookups = Map<string, Promise<Video | null>>;

/**
 * Pointers carry no playback data, so look each video up for its still and
 * slug. A video that can't be looked up would open a missing page, so its
 * row is dropped. Never rejects and gives up after 3 seconds: the answer
 * waits for this, so a failed or hung lookup must not break or stall it.
 * Pass one `lookups` map per request to fetch each video only once.
 */
export async function resolvePointers(
  client: TenantContext["client"],
  raw: unknown,
  lookups: PointerLookups = new Map()
): Promise<AnswerPointer[]> {
  if (!Array.isArray(raw)) return [];
  const lookedUp = Promise.all(
    (raw as RawPointer[]).slice(0, 2).map(async (pointer): Promise<AnswerPointer | null> => {
      if (!pointer?.videoId) return null;
      if (!lookups.has(pointer.videoId)) {
        lookups.set(
          pointer.videoId,
          client.videos.get(pointer.videoId).then((r) => r?.data ?? null, () => null)
        );
      }
      const video = await lookups.get(pointer.videoId);
      if (!video) return null;
      const time = Math.max(0, Math.floor(pointer.moments?.[0]?.timestamp ?? 0));
      return {
        videoId: video.id,
        slug: video.slug,
        title: pointer.title || video.title,
        time,
        still: thumbnailUrl(video, { time, width: 320 }),
      };
    })
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  const giveUp = new Promise<(AnswerPointer | null)[]>((resolve) => {
    timer = setTimeout(() => resolve([]), 3000);
  });
  const rows = await Promise.race([lookedUp, giveUp]);
  clearTimeout(timer);
  return rows.filter((row) => row !== null);
}
