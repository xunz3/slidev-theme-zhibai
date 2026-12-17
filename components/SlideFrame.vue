<script setup lang="ts">
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import { computed, h, useSlots } from 'vue'
import type { CSSProperties } from 'vue'
import {
  resolveFooterLabel,
  resolvePresentation,
} from '../setup/presentation-config'
import type {
  FrameVariant,
  PresentationChrome,
} from '../setup/presentation-config'
import PresetBranding from '../internals/PresetBranding.vue'
import { firstHeading, groupImages, splitLeadingHeading } from '../internals/slide-content'

const props = withDefaults(defineProps<{
  canvasStyle?: CSSProperties
  chrome?: PresentationChrome | boolean
  showFooter?: boolean | 'auto'
  variant?: FrameVariant
}>(), {
  chrome: undefined,
  showFooter: undefined,
  variant: 'default',
})

const { $slidev, $frontmatter, $renderContext, $page } = useSlideContext()
const isActive = useIsSlideActive()
const slots = useSlots()

// Only the live slide animates. Overview, next-slide previews and exports stay still.
const motionActive = computed(() => isActive.value
  && ['slide', 'presenter'].includes($renderContext.value)
  && !$slidev.nav.isPrintMode)

const configs = computed(() => (($slidev.configs ?? {}) as Record<string, any>))
// Slidev injects frontmatter as a reactive object, not a Ref.
const frontmatter = computed(() => ($frontmatter as Record<string, any>))
const presentationConfig = computed(() => configs.value.themeConfig?.presentation)

const resolved = computed(() => resolvePresentation({
  chrome: props.chrome,
  showFooter: props.showFooter,
  deck: presentationConfig.value,
  slide: frontmatter.value,
  variant: props.variant,
}))

const frameStyle = computed<CSSProperties | undefined>(() => {
  const { accent } = resolved.value
  return accent ? { '--presentation-accent': accent, '--slidev-theme-primary': accent } : undefined
})

const footerLabel = computed(() => resolveFooterLabel(configs.value, frontmatter.value))
const hasFooter = computed(() => resolved.value.showFooter
  && (resolved.value.pageNumber || Boolean(footerLabel.value)))

const contentKicker = computed(() => {
  if (!['default', 'intro', 'toc', 'center', 'two-cols', 'figure', 'references', 'image-text', 'code'].includes(resolved.value.variant)) return ''
  const value = frontmatter.value.kicker
  return typeof value === 'string' ? value.trim() : ''
})

const FrameContent = () => {
  const presentation = resolved.value
  let nodes = slots.default?.({ presentation }) ?? []
  if (slots.columns) {
    const { heading, body } = splitLeadingHeading(nodes)
    nodes = [...heading, ...slots.columns({ body })]
  } else if (presentation.variant === 'default') {
    nodes = groupImages(nodes)
  }

  if (!contentKicker.value) return nodes
  return firstHeading(nodes, heading => {
    const label = h('div', { class: 'slide-frame__kicker' }, contentKicker.value)
    if (['intro', 'center'].includes(presentation.variant)) return [label, heading]
    return [h('header', { class: 'slide-frame__heading' }, [heading, label])]
  }).content
}

// Let keyboard readers scroll a focused content region without advancing the deck.
const onContentKeydown = (event: KeyboardEvent) => {
  if (event.target !== event.currentTarget) return
  const content = event.currentTarget as HTMLElement
  if (
    content.scrollHeight > content.clientHeight + 1
    && /auto|scroll/.test(getComputedStyle(content).overflowY)
    && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)
  ) event.stopPropagation()
}
</script>

<template>
  <div
    class="slidev-layout"
    :class="[resolved.variant, { 'slidev-layout--custom-background': canvasStyle?.background || canvasStyle?.backgroundImage }]"
    :data-presentation-preset="resolved.preset"
    :data-presentation-design="resolved.design"
    :data-presentation-cover-align="resolved.variant === 'cover' ? resolved.coverAlign : undefined"
    :data-presentation-density="resolved.density"
    :style="canvasStyle"
  >
    <div
      class="slide-frame"
      :class="[
        `slide-frame--${resolved.variant}`,
        {
          'slide-frame--chrome': hasFooter,
        },
      ]"
      :data-presentation-preset="resolved.preset"
      :data-presentation-cover-align="resolved.variant === 'cover' ? resolved.coverAlign : undefined"
      :data-presentation-motion="motionActive ? 'active' : undefined"
      :style="frameStyle"
    >
      <PresetBranding
        :preset="resolved.preset"
        :variant="resolved.variant"
      />

      <main
        class="slide-frame__content"
        :tabindex="isActive ? 0 : -1"
        @keydown="onContentKeydown"
      >
        <FrameContent />
      </main>

      <footer
        v-if="hasFooter"
        class="slide-frame__footer"
        :class="{ 'slide-frame__footer--page-only': !footerLabel }"
      >
        <div v-if="footerLabel" class="slide-frame__footer-left">{{ footerLabel }}</div>
        <div v-if="resolved.pageNumber" class="slide-frame__page">
          <span class="slide-frame__page-current">{{ String($page).padStart(2, '0') }}</span>
          <span class="slide-frame__page-divider">/</span>
          <span class="slide-frame__page-total">{{ String($slidev.nav.total).padStart(2, '0') }}</span>
        </div>
      </footer>
    </div>
  </div>
</template>
