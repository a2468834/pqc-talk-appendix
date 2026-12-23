<script setup lang="ts">
import { computed } from 'vue'
import { pqTex } from '../utils/pqTex'

// Inline label with $...$ math, for places where markdown math is not parsed (inside raw HTML).
const props = defineProps<{ t: string }>()
const html = computed(() => pqTex(props.t))
</script>

<template>
  <span class="pq-tex" v-html="html" />
</template>
