<script setup lang="ts">
import { computed } from "vue";
import { ART_SCALE } from "../../manga/geometry";
import type { Point } from "../../manga/types";

const props = defineProps<{
  path: string;
  width: number;
  height: number;
  /** Where to write the label. Default: the middle. */
  labelAt?: Point;
  /** For a part laid over other layers. */
  part?: boolean;
}>();

const center = computed<Point>(
  () => props.labelAt ?? [props.width / 2, props.height / 2],
);
const folder = computed(() => props.path.slice(0, props.path.lastIndexOf("/") + 1));
const file = computed(() => props.path.slice(folder.value.length));
const size = computed(
  () => `${Math.round(props.width * ART_SCALE)}x${Math.round(props.height * ART_SCALE)}`,
);
</script>

<template>
  <svg
    class="placeholder"
    :class="{ part }"
    :viewBox="`0 0 ${width} ${height}`"
    aria-hidden="true"
  >
    <rect
      :width="width"
      :height="height"
    />
    <text
      :x="center[0]"
      :y="center[1]"
    >
      <tspan
        :x="center[0]"
        dy="-0.8em"
      >{{ folder }}</tspan>
      <tspan
        :x="center[0]"
        dy="1.25em"
        font-weight="bold"
      >{{ file }}</tspan>
      <tspan
        :x="center[0]"
        dy="1.25em"
      >{{ size }}</tspan>
    </text>
  </svg>
</template>

<style scoped>
.placeholder {
  display: block;
  width: 100%;
  height: 100%;
}

rect {
  fill: #ececec;
}

.part rect {
  fill: #fff;
  stroke: #111;
  stroke-width: 3;
  stroke-dasharray: 9 6;
}

text {
  fill: #111;
  font: 14px monospace;
  text-anchor: middle;
}
</style>
