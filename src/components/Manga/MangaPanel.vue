<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import gsap from "gsap";
import { artUrl, framePath, type PageArt } from "../../manga/art";
import {
  ART_SCALE, boundingBox, centroid, toClipPath, toLocal, toSvgPoints,
} from "../../manga/geometry";
import { drawFramePlaceholder } from "../../manga/placeholder";
import type { Box, Hotspot, HotspotAction, Layer, Locale, Panel } from "../../manga/types";
import PlaceholderArt from "./PlaceholderArt.vue";
import SpeechBubble from "./SpeechBubble.vue";

const props = defineProps<{
  panel: Panel;
  pageArt: PageArt;
  reducedMotion: boolean;
}>();

const { locale } = useI18n();

// The component is keyed by panel, so its data never changes.
const { panel } = props;
const box = boundingBox(panel.shape);
const [left, top, width, height] = box;
const corners = toLocal(panel.shape, box);
const labelAt = centroid(corners);
const art = panel.art;

const root = useTemplateRef<HTMLElement>("root");
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");

/** Hotspots exist only while this is true. */
const interactive = ref(false);
const pressed = ref(new Set<string>());

const allBubbles = panel.bubbles ?? [];
const startingBubbles = () =>
  new Set(allBubbles.filter((bubble) => !bubble.hidden).map(({ id }) => id));
const openBubbles = ref(startingBubbles());
const bubbles = computed(() => allBubbles.filter(({ id }) => openBubbles.value.has(id)));

const boxOf = (layer: Layer): Box => layer.box ?? [0, 0, width, height];
const layerStyle = (layer: Layer) => {
  const [x, y, w, h] = boxOf(layer);
  return {
    left: `${x}px`,
    top: `${y}px`,
    width: `${w}px`,
    height: `${h}px`,
    transformOrigin: layer.origin,
  };
};

/* Frame sequence */

let frame = 0;

function drawFrame(index: number) {
  if (art.kind !== "frames" || !canvas.value) return;
  frame = index;
  const context = canvas.value.getContext("2d")!;
  const path = framePath(art, index);
  const bitmap = props.pageArt.frames.get(path);
  if (bitmap) {
    context.clearRect(0, 0, canvas.value.width, canvas.value.height);
    context.drawImage(bitmap, 0, 0, canvas.value.width, canvas.value.height);
  } else if (!artUrl(path)) {
    drawFramePlaceholder(context, { path, index, count: art.count, center: labelAt });
  }
}

function playFrames(vars: gsap.TimelineVars = {}) {
  if (art.kind !== "frames") return gsap.timeline();
  const { count, fps = 6 } = art;
  const playhead = { frame: 0 };
  return gsap.timeline(vars).to(playhead, {
    frame: count,
    duration: count / fps,
    ease: "none",
    onUpdate: () => {
      const index = Math.min(count - 1, Math.floor(playhead.frame));
      if (index !== frame) drawFrame(index);
    },
  });
}

/* Reveal and hide, driven by the reader */

let revealing: gsap.core.Timeline | undefined;
/** Endless animations, which never hold up the story. */
let ambient: gsap.core.Animation[] = [];

function startAmbient() {
  if (props.reducedMotion) return;
  if (art.kind === "frames" && art.loop) ambient.push(playFrames({ repeat: -1 }));
  if (art.kind !== "layers") return;
  for (const layer of art.layers) {
    if (!layer.idle) continue;
    ambient.push(gsap.to(root.value!.querySelector(`[data-idle="${layer.id}"]`), {
      ...layer.idle, ease: "sine.inOut", repeat: -1, yoyo: true,
    }));
  }
}

function stop() {
  revealing?.kill();
  ambient.forEach((animation) => animation.kill());
  ambient = [];
  if (root.value) gsap.killTweensOf(root.value);
}

/** Returns the running animation; jump to its end to finish it. */
function reveal(): gsap.core.Timeline {
  stop();
  const playsOnce = art.kind === "frames" && !art.loop;
  drawFrame(playsOnce && props.reducedMotion ? art.count - 1 : 0);

  revealing = gsap.timeline()
    .fromTo(root.value, { autoAlpha: 0 }, {
      autoAlpha: 1,
      duration: props.reducedMotion ? 0.15 : 0.6,
      ease: "power1.inOut",
    })
    .call(() => {
      interactive.value = true;
      startAmbient();
    });
  if (playsOnce && !props.reducedMotion) revealing.add(playFrames());
  return revealing;
}

function hide() {
  stop();
  interactive.value = false;
  gsap.to(root.value, {
    autoAlpha: 0,
    duration: props.reducedMotion ? 0 : 0.2,
    onComplete: reset,
  });
}

const movingParts = () =>
  [...root.value!.querySelectorAll("[data-layer], [data-idle]")];

/** Puts back everything the reader clicked on. */
function reset() {
  pressed.value.clear();
  openBubbles.value = startingBubbles();
  const moved = movingParts();
  if (!moved.length) return;
  gsap.killTweensOf(moved);
  gsap.set(moved, { clearProps: "transform,opacity" });
}

/* Interactions */

function run(action: HotspotAction, on: boolean) {
  if (action.type === "bubble") {
    if (!openBubbles.value.delete(action.bubble)) openBubbles.value.add(action.bubble);
    return;
  }

  const target = root.value!.querySelector(`[data-layer="${action.layer}"]`);
  const { to, duration = 0.4, ease = "power2.out", mode = "toggle" } = action;
  const rest = Object.fromEntries(
    Object.keys(to).map((key) => [key, key === "scale" || key === "opacity" ? 1 : 0]),
  );
  if (mode === "toggle") {
    gsap.to(target, {
      ...(on ? to : rest),
      duration: props.reducedMotion ? 0 : duration,
      ease,
      overwrite: true,
    });
  } else if (!props.reducedMotion) {
    gsap.killTweensOf(target);
    gsap.timeline()
      .to(target, { ...to, duration, ease })
      .to(target, { ...rest, duration, ease });
  }
}

function activate(hotspot: Hotspot) {
  const on = !pressed.value.has(hotspot.id);
  if (on) pressed.value.add(hotspot.id);
  else pressed.value.delete(hotspot.id);
  hotspot.actions?.forEach((action) => run(action, on));
}

onMounted(() => {
  if (!canvas.value) return;
  canvas.value.width = width * ART_SCALE;
  canvas.value.height = height * ART_SCALE;
});

// Frames can land after the panel is shown on a very slow connection.
watch(() => props.pageArt.ready, () => drawFrame(frame));

onBeforeUnmount(() => {
  stop();
  movingParts().forEach((part) => gsap.killTweensOf(part));
  // Safari holds on to canvas memory unless the canvas is emptied.
  if (canvas.value) canvas.value.width = canvas.value.height = 0;
});

defineExpose({ id: panel.id, reveal, hide });
</script>

<template>
  <section
    ref="root"
    class="panel"
    style="visibility: hidden; opacity: 0"
    :aria-label="panel.alt[locale as Locale]"
  >
    <div
      class="frame"
      :style="{ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` }"
    >
      <div
        class="art"
        :style="{ clipPath: toClipPath(corners) }"
      >
        <template v-if="art.kind === 'image'">
          <img
            v-if="artUrl(art.src)"
            :src="artUrl(art.src)"
            alt=""
            draggable="false"
          >
          <PlaceholderArt
            v-else
            :path="art.src"
            :width="width"
            :height="height"
            :label-at="labelAt"
          />
        </template>

        <canvas
          v-else-if="art.kind === 'frames'"
          ref="canvas"
        />

        <template v-else>
          <!-- Two elements, so that idle movement and clicks never fight. -->
          <div
            v-for="(layer, i) in art.layers"
            :key="layer.id"
            class="layer"
            :data-idle="layer.id"
            :style="layerStyle(layer)"
          >
            <div
              class="layer-inner"
              :data-layer="layer.id"
              :style="{ transformOrigin: layer.origin }"
            >
              <img
                v-if="artUrl(layer.src)"
                :src="artUrl(layer.src)"
                alt=""
                draggable="false"
              >
              <PlaceholderArt
                v-else
                :path="layer.src"
                :width="boxOf(layer)[2]"
                :height="boxOf(layer)[3]"
                :label-at="layer.box ? undefined : [220, height - 32]"
                :part="i > 0"
              />
            </div>
          </div>
        </template>
      </div>

      <!-- clip-path would cut a CSS border, so the outline is drawn on top. -->
      <svg
        class="border-line"
        :viewBox="`0 0 ${width} ${height}`"
        aria-hidden="true"
      >
        <polygon :points="toSvgPoints(corners)" />
      </svg>

      <SpeechBubble
        v-for="bubble in bubbles"
        :key="bubble.id"
        :bubble="bubble"
      />

      <svg
        v-if="interactive && panel.hotspots"
        class="hotspots"
        :viewBox="`0 0 ${width} ${height}`"
      >
        <component
          :is="hotspot.href ? 'a' : 'g'"
          v-for="hotspot in panel.hotspots"
          :key="hotspot.id"
          class="hotspot"
          :aria-label="hotspot.label[locale as Locale]"
          v-bind="hotspot.href
            ? { href: hotspot.href, target: '_blank', rel: 'noopener' }
            : { role: 'button', tabindex: 0, 'aria-pressed': pressed.has(hotspot.id) }"
          @click="activate(hotspot)"
          @keydown.enter="!hotspot.href && activate(hotspot)"
          @keydown.space.prevent="!hotspot.href && activate(hotspot)"
        >
          <polygon
            v-if="Array.isArray(hotspot.area)"
            :points="toSvgPoints(hotspot.area)"
          />
          <ellipse
            v-else
            v-bind="hotspot.area"
          />
        </component>
      </svg>
    </div>
  </section>
</template>

<style scoped>
/* Slanted panels have overlapping boxes: only the hotspots take the pointer. */
.panel {
  pointer-events: none;
}

.frame,
.layer {
  position: absolute;
}

.art,
.layer-inner,
.border-line,
.hotspots {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

img,
canvas {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
}

.border-line {
  overflow: visible;
}

.border-line polygon {
  fill: none;
  stroke: #111;
  stroke-width: 1.5;
  stroke-linejoin: miter;
}

.hotspots {
  overflow: visible;
}

.hotspot {
  cursor: pointer;
  outline: none;
  pointer-events: all;
  -webkit-tap-highlight-color: transparent;
}

.hotspot > * {
  fill: transparent;
  stroke: transparent;
  stroke-width: 5;
}

.hotspot:focus-visible > * {
  stroke: #0b62d6;
}
</style>
