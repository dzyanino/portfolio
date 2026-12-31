<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";
import { useElementSize, useEventListener, useMediaQuery } from "@vueuse/core";
import { createArtStore, type PageArt } from "../../manga/art";
import { STAGE_HEIGHT, STAGE_WIDTH } from "../../manga/geometry";
import { clearFlip, flipPage } from "../../manga/pageFlip";
import type { Book, Page } from "../../manga/types";
import InkWipe from "./InkWipe.vue";
import MangaPage from "./MangaPage.vue";

const props = defineProps<{ book: Book }>();

const { t } = useI18n();
const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

/* Stage */

const viewport = useTemplateRef<HTMLElement>("viewport");
const { width, height } = useElementSize(viewport);
const scale = computed(() => Math.min(width.value / STAGE_WIDTH, height.value / STAGE_HEIGHT));

/* Story */

/** Longest wait for a page's art before showing it anyway, in ms. */
const LOAD_TIMEOUT = 8000;

const store = createArtStore();
const pages = computed(() => props.book.pages);
const pageIndex = ref(0);
/** How many panels of the page are revealed. */
const shown = ref(0);
const page = computed(() => pages.value[pageIndex.value]!);

/** Pages on the stage: one, or two while a page is being flipped. */
const sheets = shallowRef<{ page: Page; art: PageArt }[]>([]);
const sheetFor = (target: Page) => ({ page: target, art: store.load(target) });
sheets.value = [sheetFor(page.value)];

const sheetRefs = useTemplateRef<InstanceType<typeof MangaPage>[]>("sheetRefs");
const wipe = useTemplateRef<InstanceType<typeof InkWipe>>("wipe");

const sheetOf = ({ id }: Page) => sheetRefs.value!.find((sheet) => sheet.id === id)!;
const panelAt = (index: number) => sheetOf(page.value).panelAt(index);

/** What is moving: one panel, a whole page change, or nothing. */
const activity = ref<"page" | "panel" | "none">("page");
const loading = ref(true);
let running: gsap.core.Timeline | undefined;
/** Set when NEXT cuts a page change short: the rest of it is instant too. */
let hurry = false;
let unmounted = false;

const atEnd = computed(
  () => pageIndex.value === pages.value.length - 1 && shown.value === page.value.panels.length,
);
const canNext = computed(() => activity.value !== "none" || !atEnd.value);
const canPrevious = computed(() => pageIndex.value > 0 || shown.value > 1);

function play(timeline: gsap.core.Timeline): Promise<void> {
  running = timeline;
  return new Promise((resolve) => {
    timeline.eventCallback("onComplete", () => resolve());
    if (hurry) timeline.progress(1);
  });
}

function revealNextPanel(): Promise<void> {
  const panel = panelAt(shown.value);
  shown.value++;
  return play(panel.reveal());
}

async function revealPanel() {
  activity.value = "panel";
  const index = shown.value;
  await revealNextPanel();
  // PREVIOUS may have replaced this animation in the meantime.
  if (activity.value === "panel" && shown.value === index + 1) activity.value = "none";
}

async function artLoaded() {
  loading.value = true;
  let timer: ReturnType<typeof setTimeout>;
  await Promise.race([
    store.load(page.value).loading,
    new Promise((resolve) => { timer = setTimeout(resolve, LOAD_TIMEOUT); }),
  ]);
  clearTimeout(timer!);
  loading.value = false;
}

function preloadAround() {
  const next = pages.value[pageIndex.value + 1];
  store.keepOnly(next ? [page.value, next] : [page.value]);
  if (next) store.load(next);
}

/** Moves to the page `step` away and prepares its panels. */
async function openPage(step: 1 | -1, keepOld: boolean) {
  const old = sheets.value;
  pageIndex.value += step;
  shown.value = 0;
  const opened = sheetFor(page.value);
  // The old page stays last, hence on top, until the new one is ready.
  sheets.value = keepOld ? [opened, ...old] : [opened];
  await nextTick();
  await artLoaded();
  if (unmounted || step === 1) return;
  sheetOf(page.value).showAll();
  shown.value = page.value.panels.length;
}

async function wipeToPage(step: 1 | -1) {
  const towards = (step === 1) === (props.book.direction === "ltr") ? "left" : "right";
  await play(wipe.value!.cover(towards));
  await openPage(step, false);
  if (!unmounted) await play(wipe.value!.clear());
}

async function flipToPage(step: 1 | -1) {
  const oldPage = page.value;
  await openPage(step, true);
  if (unmounted) return;

  const oldSheet = sheetOf(oldPage);
  const newSheet = sheetOf(page.value);
  const forwards = step === 1;
  await play(flipPage({
    sheet: forwards ? oldSheet : newSheet,
    under: forwards ? newSheet : oldSheet,
    spine: props.book.direction === "ltr" ? "left" : "right",
    forwards,
  }));
  clearFlip(newSheet);
  sheets.value = [sheetFor(page.value)];
  await nextTick();
}

async function changePage(step: 1 | -1) {
  activity.value = "page";
  const target = pages.value[pageIndex.value + step]!;
  store.load(target);

  // Going back undoes the transition that led to the current page.
  const { transition = "flip" } = step === 1 ? target : page.value;
  // With reduced motion, the ink is only a quick fade: use it everywhere.
  if (transition === "flip" && !reducedMotion.value) await flipToPage(step);
  else await wipeToPage(step);
  if (unmounted) return;

  // Only now: freeing the old page earlier could stutter the animation.
  preloadAround();
  if (step === 1) await revealNextPanel();

  hurry = false;
  activity.value = "none";
}

function finishAnimation() {
  if (activity.value === "page") hurry = true;
  running?.progress(1);
}

function next() {
  if (activity.value !== "none") finishAnimation();
  else if (shown.value < page.value.panels.length) revealPanel();
  else if (!atEnd.value) changePage(1);
}

function previous() {
  if (activity.value === "page") return finishAnimation();
  if (!canPrevious.value) return;
  running?.kill();
  activity.value = "none";
  if (shown.value > 1) {
    shown.value--;
    panelAt(shown.value).hide();
  } else {
    changePage(-1);
  }
}

onMounted(async () => {
  await artLoaded();
  if (unmounted) return;
  preloadAround();
  await revealNextPanel();
  hurry = false;
  activity.value = "none";
});

onBeforeUnmount(() => {
  unmounted = true;
  running?.kill();
  store.keepOnly([]);
});

/* Controls: the left one is on the left whatever the reading direction. */

const controls = computed(() => {
  const forwards = { label: t("reader.next"), enabled: canNext.value, go: next };
  const backwards = { label: t("reader.previous"), enabled: canPrevious.value, go: previous };
  return props.book.direction === "ltr"
    ? { left: backwards, right: forwards }
    : { left: forwards, right: backwards };
});

useEventListener(window, "keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  // Alt+Left is "back" in browsers; a held key must not run through the story.
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.repeat || event.defaultPrevented) return;
  const target = event.target as Element;
  if (target.closest?.("input, textarea, select, [role=combobox], [role=listbox]")) return;
  event.preventDefault();
  controls.value[event.key === "ArrowLeft" ? "left" : "right"].go();
});
</script>

<template>
  <div class="reader">
    <div
      ref="viewport"
      class="viewport"
    >
      <div
        class="stage"
        :style="{
          width: `${STAGE_WIDTH}px`,
          height: `${STAGE_HEIGHT}px`,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }"
      >
        <MangaPage
          v-for="sheet in sheets"
          :key="sheet.page.id"
          ref="sheetRefs"
          :page="sheet.page"
          :page-art="sheet.art"
          :reduced-motion="reducedMotion"
          :inert="sheet.page !== page"
        />
        <InkWipe
          ref="wipe"
          :reduced-motion="reducedMotion"
        />
        <p
          v-if="loading"
          class="loading"
        >
          {{ t("reader.loading") }}
        </p>
      </div>
      <p class="rotate">
        {{ t("reader.rotate") }}
      </p>
    </div>

    <nav
      class="bar"
      :aria-label="t('reader.controls')"
    >
      <!-- aria-disabled rather than disabled, which would drop keyboard focus. -->
      <button
        v-for="(control, side) in controls"
        :key="side"
        type="button"
        class="turn"
        :class="side"
        :aria-label="control.label"
        :aria-disabled="!control.enabled"
        @click="control.enabled && control.go()"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path :d="side === 'left' ? 'M20 12H5m6-7-7 7 7 7' : 'M4 12h15m-6-7 7 7-7 7'" />
        </svg>
      </button>
      <div class="middle">
        <span aria-hidden="true">{{ pageIndex + 1 }} / {{ pages.length }}</span>
        <span
          class="sr-only"
          role="status"
        >{{ t("reader.position", {
          page: pageIndex + 1, pages: pages.length, panel: shown, panels: page.panels.length,
        }) }}</span>
        <slot />
      </div>
    </nav>
  </div>
</template>

<style scoped>
.reader {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  background: var(--ui-bg-muted);
  color: var(--ui-text-highlighted);
}

/*
 * The stage itself does not clip: a page being flipped comes towards the
 * reader and grows past its edges.
 */
.viewport {
  position: relative;
  overflow: clip;
}

.stage {
  position: absolute;
  top: 50%;
  left: 50%;
  background: #fff;
}

.loading {
  position: absolute;
  z-index: 3;
  top: 50%;
  left: 50%;
  padding: 8px 16px;
  background: #111;
  color: #fff;
  font-size: 20px;
  opacity: 0;
  transform: translate(-50%, -50%);
  /* Only shows up when the wait is noticeable. */
  animation: appear 0.2s 0.4s forwards;
}

@keyframes appear {
  to { opacity: 1; }
}

.rotate {
  position: absolute;
  inset: auto 1.5rem 1.5rem;
  display: none;
  text-align: center;
}

@media (orientation: portrait) and (pointer: coarse) and (max-width: 640px) {
  .rotate {
    display: block;
  }
}

.bar {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  padding: 4px 12px;
  background: var(--ui-bg);
}

.turn {
  grid-row: 1;
  display: grid;
  place-items: center;
  width: 64px;
  height: 44px;
  cursor: pointer;
  touch-action: manipulation;
}

.turn.left {
  grid-column: 1;
}

.turn.right {
  grid-column: 3;
}

.turn:hover {
  background: var(--ui-bg-muted);
}

.turn:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: -3px;
}

.turn[aria-disabled="true"] {
  background: none;
  cursor: default;
  opacity: 0.25;
}

.turn svg {
  width: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
}

.middle {
  grid-row: 1;
  grid-column: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}
</style>
