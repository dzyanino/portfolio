<script setup lang="ts">
import { useTemplateRef } from "vue";
import gsap from "gsap";
import { STAGE_HEIGHT, STAGE_WIDTH } from "../../manga/geometry";

const props = defineProps<{ reducedMotion: boolean }>();

/** Room outside the stage, so that the ragged edges start and end unseen. */
const MARGIN = 170;

/**
 * How late each strand of ink runs, from top to bottom (0 to 1).
 * The ink comes in almost straight and leaves in long trails.
 */
const COVER_DELAYS = [0.7, 0.1, 0.8, 0, 1];
const CLEAR_DELAYS = [0.2, 0.75, 0.35, 0.9, 0.1, 0.55, 0.8, 0.3, 0.65, 0.05, 0.5];

const ink = useTemplateRef<SVGPathElement>("ink");
const veil = useTemplateRef<SVGRectElement>("veil");

const front = COVER_DELAYS.map(() => ({ at: 0 }));
const back = CLEAR_DELAYS.map(() => ({ at: 0 }));
let heading: "left" | "right" = "left";

function toX(at: number) {
  const x = at * (STAGE_WIDTH + MARGIN * 2) - MARGIN;
  return heading === "right" ? x : STAGE_WIDTH - x;
}

/** Smooth curve through the strands of one edge. */
function edge(strands: { at: number }[], upwards: boolean) {
  const step = STAGE_HEIGHT / (strands.length - 1);
  const points = strands.map(({ at }, i) => [toX(at), i * step] as const);
  if (upwards) points.reverse();
  let path = points[0]!.join(" ");
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1]!;
    const [x2, y2] = points[i]!;
    const middle = (y1 + y2) / 2;
    path += `C${x1} ${middle} ${x2} ${middle} ${x2} ${y2}`;
  }
  return path;
}

function draw() {
  ink.value!.setAttribute("d", `M${edge(front, false)}L${edge(back, true)}Z`);
}

/** Hides the page. `towards` is the side the ink runs to. */
function cover(towards: "left" | "right"): gsap.core.Timeline {
  heading = towards;
  if (props.reducedMotion) {
    return gsap.timeline().fromTo(veil.value, { opacity: 0 }, { opacity: 1, duration: 0.15 });
  }

  gsap.set([...front, ...back], { at: 0 });
  return gsap.timeline({ onUpdate: draw })
    .to(front, {
      at: 1,
      duration: 0.6,
      ease: "power2.in",
      stagger: (i: number) => COVER_DELAYS[i]! * 0.012,
    });
}

/** Shows the page again, the ink leaving the way it was going. */
function clear(): gsap.core.Timeline {
  if (props.reducedMotion) {
    return gsap.timeline().to(veil.value, { opacity: 0, duration: 0.15 });
  }

  return gsap.timeline({ onUpdate: draw })
    .to(back, {
      at: 1,
      duration: 0.65,
      ease: "power2.out",
      stagger: (i: number) => CLEAR_DELAYS[i]! * 0.25,
    });
}

defineExpose({ cover, clear });
</script>

<template>
  <svg
    class="ink"
    :viewBox="`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`"
    aria-hidden="true"
  >
    <path ref="ink" />
    <rect
      ref="veil"
      :width="STAGE_WIDTH"
      :height="STAGE_HEIGHT"
      fill="#fff"
      opacity="0"
    />
  </svg>
</template>

<style scoped>
.ink {
  position: absolute;
  inset: 0;
  z-index: 3;
  width: 100%;
  height: 100%;
  fill: #111;
  pointer-events: none;
}
</style>
