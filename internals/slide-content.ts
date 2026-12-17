import { cloneVNode, Comment, Fragment, h, isVNode, Text } from 'vue'
import type { VNode, VNodeArrayChildren } from 'vue'

// Keep the authored H1 (including emphasis and v-click). Clone only ancestors
// whose child list changes, discarding compiler hints for the old children.
export function firstHeading(
  nodes: VNode[],
  decorate?: (heading: VNode) => VNode[],
): { heading?: VNode, content: VNode[] } {
  let heading: VNode | undefined
  const visit = (items: VNodeArrayChildren): VNodeArrayChildren => {
    for (const [index, node] of items.entries()) {
      if (!isVNode(node)) continue
      if (node.type === 'h1') {
        heading = node
        if (!decorate) return items
        return [...items.slice(0, index), ...decorate(node), ...items.slice(index + 1)]
      }
      if (!Array.isArray(node.children)) continue
      const children = visit(node.children)
      if (!heading) continue
      if (children === node.children) return items
      const result = items.slice()
      result[index] = Object.assign(cloneVNode(node), { children, dynamicChildren: null, patchFlag: 0 })
      return result
    }
    return items
  }

  const content = visit(nodes) as VNode[]
  return { heading, content }
}

// Only transparent fragments may be unwrapped when separating the title from
// a figure or a pair of columns. Headings inside authored grids stay there.
const flattenFragments = (items: VNode[]): VNode[] => items.flatMap(node =>
  node.type === Fragment && Array.isArray(node.children)
    ? flattenFragments(node.children as VNode[])
    : [node])

const isWhitespace = (node: VNode) => node.type === Text && !String(node.children).trim()

export function splitLeadingHeading(nodes: VNode[]) {
  const body = flattenFragments(nodes)
  const first = body.findIndex(node => node.type !== Comment && !isWhitespace(node))
  const heading = body[first]?.type === 'h1' ? body.splice(first, 1) : []
  return { heading, body }
}

// Markdown can wrap multiple images in a paragraph. Group only an entire
// body of plain images, leaving inline and explicitly sized images alone.
export function groupImages(nodes: VNode[]): VNode[] {
  const { heading, body } = splitLeadingHeading(nodes)
  const images = body.flatMap(node =>
    node.type === 'p' && !node.props && !node.dirs && Array.isArray(node.children)
      ? node.children as VNode[]
      : [node],
  ).filter(node => !isWhitespace(node))
  if (!images.length || !images.every(isPlainImage)) return nodes
  return [...heading, h('div', { class: 'slide-frame__images' }, images)]
}

function isPlainImage(node: VNode) {
  if (node.type !== 'img' || node.dirs) return false
  const props = node.props ?? {}
  return !['class', 'style', 'height', 'width'].some(key => key in props)
}
