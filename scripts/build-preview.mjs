import { execFile } from 'node:child_process'
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { parser } from '@slidev/cli'
import { PRESENTATION_PRESETS, resolvePresentation } from '../setup/presentation-config.ts'

const run = promisify(execFile)
const root = fileURLToPath(new URL('..', import.meta.url))
const output = resolve(root, 'dist-preview')
const sources = resolve(output, 'sources')
const definitions = [
  { id: 'gallery', file: 'preset-gallery.md', title: '中文排版对照', description: '用同一组检索实验比较三种排版和两个机构版。', comparePresets: true },
  { id: 'english', file: 'english-gallery.md', title: '英文与多人署名', description: '对照多人署名、图表、公式、代码和参考资料。', comparePresets: true },
  { id: 'technical', file: 'technical-talk.md', title: '技术分享', description: '沿请求路径找到瓶颈，验证并行检索的收益和代价。' },
  { id: 'research', file: 'research-report.md', title: '研究报告', description: '检验分布变化下的置信度，呈现公式、实验、脚注与参考文献。' },
  { id: 'course', file: 'course.md', title: '课程讲义', description: '从两组平均分相同的成绩出发，理解方差和标准差。' },
]

// Each gallery is a normal, single-preset deck. Build one download per preset
// and concatenate the variants only for the comparison viewer and its URLs.
async function buildGallery(source, file) {
  const { slides } = parser.parseSync(source, file)
  const [cover, ...rest] = slides
  const defaultPage = parser.parseSlide('---\nlayout: default\n---').frontmatterDoc
  const comparison = []
  for (const preset of PRESENTATION_PRESETS) {
    const head = cover.frontmatterDoc.clone()
    head.setIn(['themeConfig', 'presentation', 'preset'], preset)
    const first = parser.prettifySlide({ ...cover, frontmatterDoc: head })
    const variant = parser.stringify({ slides: [first, ...rest] })
    await mkdir(resolve(sources, preset), { recursive: true })
    await writeFile(resolve(sources, preset, file), variant)

    for (const slide of slides) {
      const doc = (slide.frontmatterDoc ?? defaultPage).clone()
      if (slide === cover && comparison.length) {
        for (const key of ['theme', 'themeConfig', 'lang', 'authors', 'fonts', 'footer']) doc.delete(key)
      }
      doc.setIn(['presentation', 'preset'], preset)
      comparison.push(parser.prettifySlide({ ...slide, frontmatterDoc: doc }))
    }
  }
  return parser.stringify({ slides: comparison })
}

function describePages(source, path) {
  const { slides } = parser.parseSync(source, path)
  const deck = slides[0].frontmatter.themeConfig?.presentation
  return slides.map(({ title, frontmatter, raw }, index) => ({
    no: index + 1,
    title: title || `第 ${index + 1} 页`,
    layout: frontmatter.layout ?? (index === 0 ? 'cover' : 'default'),
    preset: resolvePresentation({ deck, slide: frontmatter }).preset,
    source: raw.trim(),
  }))
}

await rm(output, { recursive: true, force: true })
await mkdir(sources, { recursive: true })

const decks = []
for (const definition of definitions) {
  const { file, id, comparePresets } = definition
  const original = await readFile(resolve(root, 'examples', file), 'utf8')
  const source = comparePresets ? await buildGallery(original, file) : original
  const path = resolve(sources, file)
  await writeFile(path, source)
  const pages = describePages(source, path)
  decks.push({ ...definition, pages })

  await run(process.execPath, [
    resolve(root, 'node_modules/@slidev/cli/bin/slidev.mjs'), 'build', path, '--theme', root,
    '--out', resolve(output, 'decks', id), '--base', './', '--router-mode', 'hash',
  ], { cwd: root, timeout: 180_000, maxBuffer: 8 * 1024 * 1024 })
  console.log(`Preview built: ${definition.title} (${pages.length} slides)`)
}
await copyFile(resolve(root, 'preview/index.html'), resolve(output, 'index.html'))
await copyFile(resolve(root, 'preview/preview.js'), resolve(output, 'preview.js'))
await writeFile(resolve(output, 'manifest.json'), `${JSON.stringify({ decks }, null, 2)}\n`)
await writeFile(resolve(output, '.nojekyll'), '')
console.log(`Preview ready: ${output}`)
