/**
 * Coordinates are in stage pixels (the stage is 1280x720).
 * - A panel's `shape` is relative to the stage.
 * - Everything inside a panel (layers, bubbles, hotspots) is relative to the
 *   top-left corner of the panel's bounding box.
 */
export type Point = [x: number, y: number];
export type Box = [x: number, y: number, width: number, height: number];

export type Locale = "en" | "fr";
export type LocalizedText = Record<Locale, string>;

/** Paths are relative to src/assets/manga/. */
export type ArtPath = string;

export interface ImageArt {
  kind: "image";
  src: ArtPath;
}

export interface FramesArt {
  kind: "frames";
  /** Folder holding frame-001.webp, frame-002.webp, … */
  dir: ArtPath;
  count: number;
  /** Frames per second. Default: 6. */
  fps?: number;
  /** Default: false, which plays once and stops on the last frame. */
  loop?: boolean;
}

export interface Motion {
  x?: number;
  y?: number;
  rotation?: number;
  scale?: number;
  opacity?: number;
}

export interface Layer {
  id: string;
  src: ArtPath;
  /** Where the image sits in the panel. Default: the whole panel. */
  box?: Box;
  /** Pivot for rotation and scale, as a CSS transform-origin. */
  origin?: string;
  /** Endless back-and-forth movement; `duration` is one way, in seconds. */
  idle?: Motion & { duration: number };
}

export interface LayersArt {
  kind: "layers";
  /** From back to front. */
  layers: Layer[];
}

export type PanelArt = ImageArt | FramesArt | LayersArt;

export interface Bubble {
  id: string;
  /** Default: "speech". */
  kind?: "speech" | "shout" | "caption";
  box: Box;
  /** Tip of the tail. Captions have none. */
  tail?: Point;
  text: LocalizedText;
  /** Font size in stage pixels. Default: 18. */
  size?: number;
  /** Stays hidden until a hotspot toggles it. */
  hidden?: boolean;
}

export type HotspotAction =
  /** Moves a layer; "toggle" (default) stays until the next click, "bounce" comes back. */
  | {
    type: "animate";
    layer: string;
    to: Motion;
    duration?: number;
    ease?: string;
    mode?: "toggle" | "bounce";
  }
  /** Shows or hides a bubble. */
  | { type: "bubble"; bubble: string };

export interface Hotspot {
  id: string;
  /** Accessible name: what activating it does. */
  label: LocalizedText;
  /** Click area: a polygon, or an ellipse. */
  area: Point[] | { cx: number; cy: number; rx: number; ry: number };
  /** Makes the hotspot a link opening in a new tab. */
  href?: string;
  actions?: HotspotAction[];
}

export interface Panel {
  id: string;
  /** Corners in stage pixels. Any number of points, clockwise. */
  shape: Point[];
  art: PanelArt;
  /** Description for screen readers. */
  alt: LocalizedText;
  bubbles?: Bubble[];
  hotspots?: Hotspot[];
}

/** "ink" floods the page; "flip" turns it like a book. */
export type Transition = "ink" | "flip";

export interface Page {
  id: string;
  /** How the story arrives here from the page before, and goes back to it. Default: "flip". */
  transition?: Transition;
  /** In reading order: this is the order in which they are revealed. */
  panels: Panel[];
}

export interface Book {
  direction: "ltr" | "rtl";
  pages: Page[];
}
