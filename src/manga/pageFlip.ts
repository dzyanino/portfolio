import gsap from "gsap";

interface Sheet {
  root: HTMLElement | null;
  shade: HTMLElement | null;
}

/** Eye distance, in stage pixels: lower is more dramatic. */
const PERSPECTIVE = 4500;
const DURATION = 0.9;

/**
 * Turns a page around its spine, like a book.
 * Forwards, `sheet` is the old page and swings away to uncover `under`.
 * Backwards, `sheet` is the page before and swings back on top.
 */
export function flipPage(options: {
  sheet: Sheet;
  under: Sheet;
  spine: "left" | "right";
  forwards: boolean;
}): gsap.core.Timeline {
  const { sheet, under, spine, forwards } = options;
  const outer = spine === "left" ? "right" : "left";
  const away = spine === "left" ? -90 : 90;

  gsap.set(under.root, { zIndex: 1 });
  gsap.set(sheet.root, {
    zIndex: 2,
    transformPerspective: PERSPECTIVE,
    transformOrigin: `${spine} center`,
  });
  // The sheet darkens as it stands up; its shadow falls next to the spine.
  gsap.set(sheet.shade, {
    background: `linear-gradient(to ${outer}, rgb(0 0 0 / 0.75), rgb(0 0 0 / 0.2))`,
  });
  gsap.set(under.shade, {
    background: `linear-gradient(to ${outer}, rgb(0 0 0 / 0.55), rgb(0 0 0 / 0.1))`,
  });

  // Progress of the turn: 0 is flat on the book, 1 is out of sight.
  const [start, end] = forwards ? [0, 1] : [1, 0];
  const defaults = { duration: DURATION, ease: "power2.inOut" };

  return gsap.timeline({ defaults })
    .fromTo(sheet.root, { rotationY: start * away }, { rotationY: end * away }, 0)
    .fromTo(sheet.shade, { opacity: start }, { opacity: end }, 0)
    .fromTo(under.shade, { opacity: 1 - start }, { opacity: 1 - end }, 0)
    // A slight twist halfway keeps the paper from looking like a door.
    .to(sheet.root, {
      skewY: spine === "left" ? -2.5 : 2.5,
      duration: DURATION / 2,
      ease: "sine.inOut",
      repeat: 1,
      yoyo: true,
    }, 0);
}

/** Leaves no trace of the flip on the page that stays. */
export function clearFlip({ root, shade }: Sheet) {
  gsap.set(root, { clearProps: "transform,transformOrigin,zIndex" });
  gsap.set(shade, { clearProps: "opacity,background" });
}
