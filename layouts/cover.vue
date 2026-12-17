<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import { computed, h, isVNode, useSlots } from 'vue'
import { firstHeading } from '../internals/slide-content'
import Authors from '../components/Authors.vue'
import Figure from '../components/Figure.vue'
import SlideFrame from '../components/SlideFrame.vue'
import Seal from '../components/Seal.vue'
import {
  normalizeMediaFit,
  normalizeMediaPosition,
  normalizeMediaSource,
} from '../setup/media'
import { resolveDeckAuthors } from '../setup/authors'
import type { MediaFit } from '../setup/media'
import type { PresentationChrome, ResolvedPresentationState } from '../setup/presentation-config'

const props = withDefaults(defineProps<{
  background?: string
  chrome?: PresentationChrome | boolean
  date?: string
  eyebrow?: string
  image?: string
  imageAlt?: string
  imageFit?: MediaFit
  imagePosition?: string
}>(), {
  chrome: undefined,
  imageFit: 'contain',
})

const { $slidev, $frontmatter } = useSlideContext()
const slots = useSlots()

const configs = computed(() => (($slidev.configs ?? {}) as Record<string, unknown>))
// Slidev injects frontmatter as a reactive object, not a Ref.
const frontmatter = computed(() => ($frontmatter as Record<string, unknown>))
const title = computed(() => {
  const value = frontmatter.value.title ?? configs.value.title
  return typeof value === 'string' ? value.trim() : ''
})

const vnodeText = (value: unknown): string => {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (Array.isArray(value)) return value.map(vnodeText).join('')
  if (!isVNode(value)) return ''
  return vnodeText(value.children)
}

const subtitle = computed(() => {
  const value = frontmatter.value.subtitle ?? configs.value.subtitle
  return typeof value === 'string' ? value.trim() : ''
})
const eyebrow = computed(() => {
  const value = frontmatter.value.eyebrow ?? props.eyebrow
  return typeof value === 'string' ? value.trim() : ''
})
const date = computed(() => {
  const value = frontmatter.value.date ?? props.date
  return typeof value === 'string' ? value.trim() : ''
})
const image = computed(() => normalizeMediaSource(props.image))
const imageAlt = computed(() => (
  props.imageAlt === undefined ? 'Cover image' : props.imageAlt
))
const imageFit = computed(() => normalizeMediaFit(props.imageFit, 'contain'))
const imagePosition = computed(() => (
  normalizeMediaPosition(props.imagePosition, 'center')
))
const authors = computed(() => resolveDeckAuthors(configs.value))
const hasAuthors = computed(() => authors.value.length > 0)

const escapeCssString = (value: string) => value
  .replace(/\\/g, '\\\\')
  .replace(/"/g, '\\"')
  .replace(/\0/g, '\ufffd')
  .replace(/[\n\r\f]/g, character => `\\${character.charCodeAt(0).toString(16)} `)

const background = computed(() => normalizeMediaSource(props.background))
const style = computed(() => {
  if (!background.value) return undefined
  return {
    backgroundImage: `url("${escapeCssString(background.value)}")`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
  }
})

const CoverComposition = ({ presentation }: { presentation: ResolvedPresentationState }) => {
  const { seal, coverAlign } = presentation
  const subtitleNode = subtitle.value
    ? h('div', { class: 'slide-cover__subtitle' }, subtitle.value)
    : null
  const { heading, content } = firstHeading(
    slots.default?.() ?? [],
    subtitleNode ? heading => [heading, subtitleNode] : undefined,
  )
  const hasVisual = Boolean(slots.visual || image.value)
  const headline = heading ? vnodeText(heading.children).trim() : title.value
  // Estimate in half-width units, including full-width punctuation. CSS uses
  // the title column's width so the same headline can fit different layouts.
  const titleLength = [...headline].reduce((length, char) => (
    length + (/[⺀-鿿가-힯豈-﫿！-｠]/u.test(char) ? 2 : 1)
  ), 0)

  // Long labels stay above the title so they can wrap horizontally.
  const hasSpine = coverAlign === 'left'
    && eyebrow.value.length > 0 && Array.from(eyebrow.value).length <= 40
  const label = eyebrow.value
    ? h('div', { class: hasSpine ? 'slide-cover__spine' : 'slide-cover__eyebrow' }, eyebrow.value)
    : null

  return h('div', {
    style: { '--cover-title-units': Math.max(1, titleLength) },
    class: ['slide-cover', {
      'slide-cover--has-spine': hasSpine,
      'slide-cover--has-visual': hasVisual,
      'slide-cover--long-title': titleLength > 30,
      'slide-cover--dense-title': titleLength > 72,
      'slide-cover--collaboration': authors.value.length > 1,
      'slide-cover--many-authors': authors.value.length > 3,
    }],
  }, [
    hasSpine ? label : null,
    h('div', { class: 'slide-cover__main' }, [
      hasSpine ? null : label,
      !heading && headline ? h('h1', { class: 'slide-cover__title' }, headline) : null,
      heading ? null : subtitleNode,
      h('div', { class: 'slide-cover__body' }, content),
    ]),
    hasVisual ? h('div', { class: 'slide-cover__visual' },
      slots.visual ? slots.visual() : [h(Figure, {
        src: image.value,
        alt: imageAlt.value,
        fit: imageFit.value,
        imagePosition: imagePosition.value,
      })],
    ) : null,
    (date.value || hasAuthors.value || seal) ? h('div', {
      class: ['slide-cover__meta', { 'slide-cover__meta--collaboration': authors.value.length > 1 }],
    }, [
      hasAuthors.value ? h(Authors, { variant: 'cover' }) : null,
      date.value ? h('span', { class: 'slide-cover__date' }, date.value) : null,
      seal ? h(Seal, { text: seal }) : null,
    ]) : null,
  ])
}
</script>

<template>
  <SlideFrame v-slot="{ presentation }" variant="cover" :chrome="chrome" :canvas-style="style">
    <CoverComposition :presentation="presentation" />
  </SlideFrame>
</template>
