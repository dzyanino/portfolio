import { markRaw, shallowReactive } from "vue";
import type { ArtPath, FramesArt, Page } from "./types";

// Listing files at build time tells missing art apart without any request.
const files = import.meta.glob<string>("/src/assets/manga/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** URL of an art file, or undefined while it has not been drawn yet. */
export const artUrl = (path: ArtPath): string | undefined =>
  files[`/src/assets/manga/${path}`];

export const framePath = (art: FramesArt, index: number): ArtPath =>
  `${art.dir}/frame-${String(index + 1).padStart(3, "0")}.webp`;

export interface PageArt {
  /** Turns true once every file has been loaded, or has failed to. */
  ready: boolean;
  frames: Map<ArtPath, ImageBitmap>;
  loading: Promise<void>;
}

interface Entry extends PageArt {
  /** Held so that the browser keeps the decoded images. */
  images: HTMLImageElement[];
  abort: AbortController;
}

/** Loads pages ahead of time and frees the ones left behind. */
export function createArtStore() {
  const entries = new Map<Page, Entry>();

  async function loadFrame(entry: Entry, path: ArtPath, url: string) {
    const { signal } = entry.abort;
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`${response.status} for ${path}`);
    const bitmap = await createImageBitmap(await response.blob());
    if (signal.aborted) bitmap.close();
    else entry.frames.set(path, bitmap);
  }

  function loadImage(entry: Entry, url: string) {
    const image = new Image();
    image.src = url;
    entry.images.push(image);
    return image.decode();
  }

  function load(page: Page): PageArt {
    const existing = entries.get(page);
    if (existing) return existing;

    const entry: Entry = shallowReactive({
      ready: false,
      frames: markRaw(new Map()),
      images: markRaw([]),
      abort: markRaw(new AbortController()),
      loading: Promise.resolve(),
    });
    entries.set(page, entry);

    const jobs: Promise<void>[] = [];
    const add = (path: ArtPath, start: (url: string) => Promise<void>) => {
      const url = artUrl(path);
      if (!url) return;
      jobs.push(start(url).catch((error: unknown) => {
        if (!entry.abort.signal.aborted) console.warn(`Could not load ${path}`, error);
      }));
    };

    for (const { art } of page.panels) {
      if (art.kind === "image") {
        add(art.src, (url) => loadImage(entry, url));
      } else if (art.kind === "layers") {
        for (const { src } of art.layers) add(src, (url) => loadImage(entry, url));
      } else {
        for (let i = 0; i < art.count; i++) {
          const path = framePath(art, i);
          add(path, (url) => loadFrame(entry, path, url));
        }
      }
    }

    entry.loading = Promise.all(jobs).then(() => {
      entry.ready = true;
    });
    return entry;
  }

  /** Frees every page except those given. */
  function keepOnly(pages: Page[]) {
    for (const [page, entry] of entries) {
      if (pages.includes(page)) continue;
      entry.abort.abort();
      for (const bitmap of entry.frames.values()) bitmap.close();
      entry.frames.clear();
      entries.delete(page);
    }
  }

  return { load, keepOnly };
}
