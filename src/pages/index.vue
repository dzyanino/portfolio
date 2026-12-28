<script lang="ts" setup>
import MangaReader from "../components/Manga/MangaReader.vue";
import { book } from "../manga/book";
</script>

<template>
  <MangaReader :book="book">
    <LocaleSelector />
  </MangaReader>
</template>
