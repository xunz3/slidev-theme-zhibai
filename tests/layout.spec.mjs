import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium } from 'playwright-chromium'

const root = fileURLToPath(new URL('..', import.meta.url))
const image = '<figure class="obsidian-slidev-media obsidian-slidev-media--image"><img :src="&quot;/test.svg&quot;" alt="Sample" /></figure>'
const cases = [
  ['layout: default\nlang: zh-CN', 'Short.'],
  ['layout: default\nfooter: false\npageNumber: false', 'No footer'],
  ['layout: two-cols-header\nfooter: false\npageNumber: false', '::left::\n\nNo footer'],
  ['presentation: { preset: qingdai, density: spacious }\nkicker: Study', 'A longer opening.\n\n- One\n- Two'],
  ['presentation: { preset: ict, density: compact }\nzoom: 0.74', '| A | B |\n| - | - |\n| 1 | 2 |'],
  ['layout: two-cols-header\npresentation: { preset: ucas }', '::left::\n\nLeft\n\n::right::\n\nRight'],
  ['layout: image-left\nimage: /test.svg\npresentation: { preset: songmo }', 'Narrative'],
  ['layout: figure\nfigureVariant: minimal', '<figure><img :src="&quot;/test.svg&quot;" alt="Sample" /><figcaption>Caption</figcaption></figure>'],
  ['layout: default', image],
  ['layout: default', image.repeat(3)],
  ['layout: default', '<img src="./test.svg" alt="Full page" />'],
  ['layout: default', Array(4).fill('<img src="./test.svg" alt="Panel" />').join('\n')],
  ['layout: default', '![Full page](./test.svg)'],
  ['layout: default\nkicker: Comparison', '![A](./test.svg)\n![B](./test.svg)\n\n![C](./test.svg)'],
  ['layout: default', '<img width="48" src="./test.svg" alt="Sized by author" />'],
  ['layout: default', 'Inline <img width="20" src="./test.svg" alt="Symbol" /> text.'],
  ['layout: default', `<div class="grid grid-cols-4">\n${image.repeat(8)}\n</div>`],
  ['layout: toc\nsections: [A, B, C, D, E, F, G, H, I, J]', ''],
]

// Each public ID still selects a distinct palette, but only three designs
// define the typography and alignment. The two institutions own their marks.
const covers = [
  { preset: 'zhubai' },
  { preset: 'qingdai', align: 'center' },
  { preset: 'songmo' },
  { preset: 'ucas', design: 'qingdai', align: 'center' },
  { preset: 'ict', design: 'songmo' },
  { preset: 'zhubai', bare: true },
  { preset: 'songmo', title: '为什么平均值还不够？', lines: 1 },
  { preset: 'zhubai', title: '复杂光照条件下的三维重建与材质估计', lines: 1 },
  { preset: 'zhubai', title: 'One<br>**Two**', lines: 2, meta: 'subtitle: After the heading' },
  { preset: 'zhubai', meta: 'image: /test.svg\nimageAlt: My figure' },
  { preset: 'qingdai', meta: 'background: /test.svg', align: 'center' },
  { preset: 'zhubai', meta: 'presentationCoverAlign: center', align: 'center' },
  { preset: 'qingdai', align: 'center', body: '::visual::\n\nMy chart' },
  { preset: 'zhubai', meta: 'image: /test.svg', body: '::visual::\n\nMy chart' },
  { preset: 'zhubai', title: 'A long, detailed report on the relationship between calibration and accuracy under distribution shift' },
]

const sections = [
  { preset: 'zhubai', number: '01' },
  { preset: 'qingdai', number: '02', kicker: '方法' },
  { preset: 'songmo', kicker: false },
  { preset: 'ucas', number: '04' },
  { preset: 'ict', number: '05' },
]

test('reading layouts and preset compositions', async (t) => {
  const artifacts = join(root, '.artifacts')
  await mkdir(artifacts, { recursive: true })
  const dir = await mkdtemp(join(artifacts, 'layout-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await mkdir(join(dir, 'public'))
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><circle r="500"/></svg>'
  await writeFile(join(dir, 'test.svg'), svg)
  await writeFile(join(dir, 'public/test.svg'), svg)
  const deck = [
    ...cases.map(([meta, body]) =>
      `---\n${meta}\n---\n\n${meta.startsWith('layout: toc') ? '' : '# Results'}\n\n${body}\n`),
    ...covers.map(({ preset, bare, meta = '', body = '', title = 'Evidence' }) => {
      const options = bare ? '' : `presentation: { preset: ${preset}, seal: 知白 }\neyebrow: Research\n${meta}\n`
      return `---\nlayout: cover\n${options}---\n\n# ${title}\n\n${body}\n`
    }),
    ...sections.map(({ preset, kicker }) =>
      `---\nlayout: section\npresentation: { preset: ${preset} }\n${kicker === undefined ? '' : `kicker: ${kicker}`}\n---\n\n# The next question\n`),
  ].join('\n')
  await writeFile(join(dir, 'slides.md'), deck)
  const out = join(dir, 'dist')
  await promisify(execFile)(process.execPath, [
    join(root, 'node_modules/@slidev/cli/bin/slidev.mjs'), 'build', join(dir, 'slides.md'),
    '--theme', root, '--out', out, '--router-mode', 'hash',
  ])
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.host !== 'localhost') return route.abort()
    await route.fulfill({ path: join(out, url.pathname === '/' ? 'index.html' : url.pathname) })
  })
  await page.goto('http://localhost/#/1')
  const visit = async (no) => {
    await page.evaluate(n => { location.hash = '/' + n }, no)
    const slide = page.locator(`[data-slidev-no="${no}"] .slidev-layout`).first()
    await slide.locator('h1').first().waitFor()
    return slide
  }

  for (const [index, [meta, body]] of cases.entries()) {
    const slide = await visit(index + 1)
    const result = await slide.evaluate(async (layout) => {
      const images = [...layout.querySelectorAll('img')]
      await Promise.all(images.map(img => img.decode()))
      await document.fonts.ready
      const canvas = layout.getBoundingClientRect()
      const main = layout.querySelector('main') ?? layout
      const title = layout.querySelector('h1')
      const heading = title.getBoundingClientRect()
      const scale = canvas.width / 980
      return {
        design: layout.dataset.presentationDesign,
        footer: Boolean(layout.querySelector('.slide-frame__footer')),
        align: getComputedStyle(title).textAlign,
        origin: [Math.round((heading.x - canvas.x) / scale), Math.round((heading.y - canvas.y) / scale)],
        overflow: Math.max(main.scrollHeight - main.clientHeight, main.scrollWidth - main.clientWidth),
        grouped: Boolean(main.querySelector('.slide-frame__images')),
        authoredWidth: main.querySelector('img[width]')?.offsetWidth,
        images: images.filter(img => img.offsetHeight > 0 && img.getBoundingClientRect().bottom <= main.getBoundingClientRect().bottom + 1).length,
        items: layout.querySelectorAll('[role="listitem"]').length,
        text: main.innerText,
      }
    })
    assert.ok(['start', 'left'].includes(result.align), meta)
    assert.deepEqual(result.origin, [36, 28], meta)
    assert.ok(result.overflow <= 1, `${meta}: ${result.overflow}px overflow`)
    assert.equal(result.footer, !meta.includes('footer: false'), meta)
    if (meta.includes('preset: ucas')) assert.equal(result.design, 'qingdai')
    const embedded = body.match(/<img|!\[/g)
    if (embedded) assert.equal(result.images, embedded.length, meta)
    if (body.startsWith('Inline')) assert.match(result.text, /Inline[\s\S]*text\./)
    if (body.includes('width=')) {
      assert.equal(result.grouped, false, body)
      assert.equal(result.authoredWidth, body.startsWith('Inline') ? 20 : 48, body)
    }
    if (meta.includes('image-left')) {
      assert.match(result.text, /Narrative/)
      assert.equal(result.images, 1)
    }
    if (meta.includes('layout: toc')) {
      assert.equal(result.items, 10)
      assert.match(result.text, /^目录/)
      const rows = await slide.getByRole('listitem').evaluateAll(items => items.map(item => item.getBoundingClientRect().top))
      assert.ok(rows[4] > rows[0])
      assert.equal(rows[5], rows[0])
    }
  }

  for (const [index, item] of covers.entries()) {
    const slide = await visit(cases.length + index + 1)
    const { preset, design = preset, align = 'left' } = item
    const result = await slide.evaluate(async (layout) => {
      await Promise.all([...layout.querySelectorAll('img')].map(image => image.decode()))
      const cover = layout.querySelector('.slide-cover')
      const main = cover.querySelector('.slide-cover__main')
      const heading = main.querySelector('h1')
      const brand = layout.querySelector('.slide-frame > img')
      const title = heading.getBoundingClientRect()
      const visual = cover.querySelector('.slide-cover__visual')
      return {
        preset: layout.dataset.presentationPreset,
        design: layout.dataset.presentationDesign,
        align: getComputedStyle(cover).textAlign,
        background: getComputedStyle(layout).backgroundImage,
        text: cover.innerText.trim(),
        titles: main.querySelectorAll('h1').length,
        emphasis: heading.querySelector('strong')?.textContent,
        subtitle: heading.nextElementSibling?.textContent,
        fullWidth: main.clientWidth > cover.clientWidth * 0.85,
        lines: Math.round(heading.offsetHeight / parseFloat(getComputedStyle(heading).lineHeight)),
        hasImage: Boolean(cover.querySelector('img')) || [null, '::before', '::after']
          .some(pseudo => getComputedStyle(cover, pseudo).backgroundImage.includes('url(')),
        brand: brand?.alt,
        clear: !brand || brand.getBoundingClientRect().bottom <= title.top,
        visual: visual?.textContent,
        alt: visual?.querySelector('img')?.alt,
      }
    })
    const label = JSON.stringify(item)
    assert.equal(result.preset, preset, label)
    assert.equal(result.design, design, label)
    assert.equal(result.align, align, label)
    assert.equal(result.titles, 1, label)
    if (item.meta?.includes('subtitle:')) {
      assert.equal(result.emphasis, 'Two', label)
      assert.equal(result.subtitle, 'After the heading', label)
    }
    if (item.bare) assert.equal(result.text, 'Evidence', label)
    const image = item.meta?.includes('image:') && !item.body
    assert.equal(result.hasImage, Boolean(image), label)
    assert.equal(result.fullWidth, !image && !item.body, label)
    if (image) assert.equal(result.alt, 'My figure', label)
    if (item.meta?.includes('background:')) assert.match(result.background, /test\.svg/, label)
    else assert.equal(result.background, 'none', label)
    if (item.lines) assert.equal(result.lines, item.lines, label)
    assert.equal(Boolean(result.brand), preset !== design, label)
    assert.ok(result.clear, label)
    if (item.body) assert.match(result.visual, /My chart/)
  }

  for (const [index, { preset, kicker, number }] of sections.entries()) {
    const slide = await visit(cases.length + covers.length + index + 1)
    const result = await slide.evaluate(layout => ({
      number: layout.querySelector('.slide-layout-section__index')?.textContent,
      kicker: layout.querySelector('.slide-layout-section__kicker')?.textContent,
      brand: layout.querySelector('.slide-frame > img')?.alt,
    }))
    assert.equal(result.number, number, preset)
    assert.equal(result.kicker, kicker || undefined, preset)
    assert.equal(result.brand, ['ucas', 'ict'].includes(preset) ? '' : undefined, preset)
  }
})
