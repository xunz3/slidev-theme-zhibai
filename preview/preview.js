const $ = selector => document.querySelector(selector)
const iframe = $('#slides')
const presetButtons = [...document.querySelectorAll('[data-preset]')]
const labels = {
  cover: '封面', section: '章节', default: '正文', 'two-cols-header': '图表与对照',
  'two-cols': '双栏与公式', quote: '引用', fact: '大数字', code: '代码', references: '参考资料', end: '结束',
}
const identities = {
  zhubai: '朱白 · 宋体标题从左起排，竖排眉题与朱色章号呼应。',
  qingdai: '青黛 · 标题与署名共用中轴，正文以靛蓝细线分隔。',
  songmo: '松墨 · 以黑底大字开场和收尾，正文以字重和间距区分层级。',
  ucas: 'UCAS · 沿用青黛的中轴排版，配中国科学院大学中英双语标识。',
  ict: 'ICT · 沿用松墨的无衬线排版，配计算所标识、蓝色编号和网格。',
}

async function loadManifest() {
  try {
    const response = await fetch('./manifest.json')
    if (!response.ok) throw new Error(`Preview manifest returned ${response.status}`)
    return await response.json()
  } catch (error) {
    $('#description').hidden = false
    $('#description').textContent = '无法载入预览目录。请从预览服务器打开此页面。'
    throw error
  }
}

const { decks } = await loadManifest()
const query = new URLSearchParams(location.search)
let deck = decks.find(item => item.id === query.get('deck')) ?? decks[0]
let preset = presetButtons.find(button => button.dataset.preset === query.get('preset'))?.dataset.preset ?? 'zhubai'
let dark = query.get('mode') === 'dark'
let current

function visiblePages() {
  return deck.comparePresets ? deck.pages.filter(page => page.preset === preset) : deck.pages
}

function syncMode() {
  document.documentElement.classList.toggle('dark', dark)
  iframe.contentDocument?.documentElement.classList.toggle('dark', dark)
  $('#mode').setAttribute('aria-pressed', String(dark))
  $('#mode').textContent = dark ? '浅色预览' : '深色预览'
}

function pageButton(page, index) {
  const button = document.createElement('button')
  button.className = 'page'
  button.textContent = deck.comparePresets ? labels[page.layout] ?? page.title : String(index + 1)
  button.title = page.title
  if (page === current) button.setAttribute('aria-current', 'page')
  button.addEventListener('click', () => render(page))
  return button
}

function render(page, navigate = true) {
  current = page
  preset = page.preset
  const pages = visiblePages()
  const index = pages.indexOf(page)
  const path = `./decks/${deck.id}/index.html`
  $('#deck').value = deck.id
  $('#description').textContent = deck.description
  $('#presets').hidden = !deck.comparePresets
  for (const button of presetButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.preset === preset))
  }
  $('#identity').textContent = deck.comparePresets ? identities[preset] : deck.description
  $('#source').textContent = page.source
  $('#source-label').textContent = `${page.title} · ${page.layout}`
  $('#status').textContent = ''
  $('#download').href = deck.comparePresets ? `./sources/${preset}/${deck.file}` : `./sources/${deck.file}`
  $('#download').download = deck.comparePresets ? `${preset}-${deck.file}` : deck.file
  $('#open').href = `${path}#/${page.no}`
  $('#counter').textContent = [index + 1, pages.length].map(n => String(n).padStart(2, '0')).join(' / ')
  $('#previous').disabled = index === 0
  $('#next').disabled = index === pages.length - 1
  $('#pages').replaceChildren(...pages.map(pageButton))

  const params = new URLSearchParams({ deck: deck.id, preset, page: page.no, mode: dark ? 'dark' : 'light' })
  history.replaceState(null, '', `?${params}`)
  if (navigate) {
    if (iframe.dataset.deck === deck.id) iframe.contentWindow.location.hash = `/${page.no}`
    else {
      iframe.dataset.deck = deck.id
      iframe.src = `${path}?embedded=true#/${page.no}`
    }
  }
  syncMode()
}

function selectDeck(item) {
  deck = item
  render(visiblePages()[0])
}

for (const item of decks) {
  $('#deck').add(new Option(item.title, item.id))
  if (item.comparePresets) continue
  const card = $('#resource').content.firstElementChild.cloneNode(true)
  card.querySelector('h2').textContent = item.title
  card.querySelector('p').textContent = item.description
  const view = card.querySelector('.view')
  view.href = `?deck=${item.id}`
  view.addEventListener('click', event => {
    event.preventDefault()
    selectDeck(item)
    $('#deck').focus()
  })
  card.querySelector('[download]').href = `./sources/${item.file}`
  $('#resources').append(card)
}

$('#deck').addEventListener('change', event => selectDeck(decks[event.target.selectedIndex]))
for (const button of presetButtons) {
  button.addEventListener('click', () => {
    const index = visiblePages().indexOf(current)
    preset = button.dataset.preset
    render(visiblePages()[index])
  })
}
for (const [id, offset] of [['previous', -1], ['next', 1]]) {
  $(`#${id}`).addEventListener('click', () => {
    const pages = visiblePages()
    const page = pages[pages.indexOf(current) + offset]
    if (page) render(page)
  })
}

$('#mode').addEventListener('click', () => {
  dark = !dark
  render(current, false)
})
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(current.source)
    $('#status').textContent = 'Markdown 已复制。'
  } catch {
    window.getSelection().selectAllChildren($('#source'))
    $('#status').textContent = '已选中 Markdown，请手动复制。'
  }
})

// Slidev can update the URL through history.replaceState without a hashchange
// when navigating with the keyboard or an outline in the same-origin iframe.
iframe.addEventListener('load', syncMode)
setInterval(() => {
  const frame = iframe.contentDocument?.location
  if (!frame || frame.pathname !== new URL(iframe.src).pathname) return
  const no = Number(frame.hash.match(/^#\/(\d+)/)?.[1])
  const page = deck.pages[no - 1]
  if (page && page !== current) render(page, false)
}, 200)

render(visiblePages().find(page => page.no === Number(query.get('page'))) ?? visiblePages()[0])
