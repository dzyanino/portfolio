<script setup lang="ts">
import { useTemplateRef } from "vue";
import type { PageArt } from "../../manga/art";
import type { Page } from "../../manga/types";
import MangaPanel from "./MangaPanel.vue";

const props = defineProps<{
  page: Page;
  pageArt: PageArt;
  reducedMotion: boolean;
}>();

const root = useTemplateRef<HTMLElement>("root");
const shade = useTemplateRef<HTMLElement>("shade");
const panels = useTemplateRef<InstanceType<typeof MangaPanel>[]>("panels");

/** Vue does not keep these refs in page order, hence the search by id. */
function panelAt(index: number) {
  const { id } = props.page.panels[index]!;
  return panels.value!.find((panel) => panel.id === id)!;
}

function showAll() {
  for (const panel of panels.value!) panel.reveal().progress(1);
}

defineExpose({ id: props.page.id, root, shade, panelAt, showAll });
</script>

<template>
  <div
    ref="root"
    class="page"
  >
    <MangaPanel
      v-for="panel in page.panels"
      :key="panel.id"
      ref="panels"
      :panel="panel"
      :page-art="pageArt"
      :reduced-motion="reducedMotion"
    />
    <div
      ref="shade"
      class="shade"
    />
  </div>
</template>

<style scoped>
/* "clip" and not "hidden": focusing a hotspot must not scroll the page. */
.page {
  position: absolute;
  inset: 0;
  overflow: clip;
  background: #fff;
}

/* Shadow used while a page is turning. */
.shade {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
}
</style>
