<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { bubblePath } from "../../manga/geometry";
import type { Bubble, Locale } from "../../manga/types";

const props = defineProps<{ bubble: Bubble }>();

const { locale } = useI18n();

const path = computed(() => bubblePath(props.bubble));
const style = computed(() => {
  const [left, top, width, height] = props.bubble.box;
  return {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    fontSize: `${props.bubble.size ?? 18}px`,
  };
});
</script>

<template>
  <div
    class="bubble"
    :style="style"
  >
    <svg aria-hidden="true">
      <path :d="path" />
    </svg>
    <p>{{ bubble.text[locale as Locale] }}</p>
  </div>
</template>

<style scoped>
.bubble {
  position: absolute;
  display: grid;
  place-items: center;
}

svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

path {
  fill: #fff;
  stroke: #111;
  stroke-width: 1.5;
  stroke-linejoin: round;
}

p {
  position: relative;
  max-width: 78%;
  color: #111;
  line-height: 1.25;
  text-align: center;
  text-wrap: balance;
}
</style>
