<script setup lang="ts">
import type {
  FrameVariant,
  PresentationPreset,
} from '../setup/presentation-config'
import ictWordmark from '../assets/ICT/signature-official.png'
import ucasSignature from '../assets/UCAS/emblem-name-bilingual-hz.svg'

defineProps<{
  preset: PresentationPreset
  variant: FrameVariant
}>()
</script>

<template>
  <template v-if="variant === 'cover' || variant === 'section' || variant === 'closing'">
    <img
      v-if="preset === 'ucas'"
      class="slide-frame__ucas-wordmark"
      :src="ucasSignature"
      :alt="variant === 'cover' ? 'University of Chinese Academy of Sciences' : ''"
      width="1016"
      height="213"
      decoding="async"
    />
    <img
      v-else-if="preset === 'ict'"
      class="slide-frame__ict-lockup"
      :src="ictWordmark"
      :alt="variant === 'cover' ? 'Institute of Computing Technology, Chinese Academy of Sciences' : ''"
      width="569"
      height="86"
      decoding="async"
    />
  </template>
</template>
