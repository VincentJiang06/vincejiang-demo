let encode, matches
const $ = (id) => document.getElementById(id)
const text = (id, s) => {
  $(id).textContent = s
}
const bytes = new TextEncoder()
const status = (kind, label) => {
  $('status').dataset.state = kind
  text('status', label)
}
const press = (el, yes) => el.setAttribute('aria-pressed', String(yes))
let designs = [],
  selected = 0,
  color,
  kind = 'round',
  rev = 0,
  task,
  proof,
  uri
const active = () => designs[selected]
const paint = (d) => d.colors.find((c) => c.id === color)
const svgBlob = (s) => new Blob([s], { type: 'image/svg+xml;charset=utf-8' })
const label = { round: '圆点', soft: '圆角', square: '方格' }
function symbol(d, palette, mat, style) {
  const n = mat.size,
    pitch = d.span / (n + 8),
    pieces = []
  pieces.push(
    `<g id="layer-code" transform="translate(${d.cx} ${d.cy}) rotate(${d.angle}) scale(${pitch}) translate(${-n / 2} ${-n / 2})" fill="${palette.ink}"><rect x="-4" y="-4" width="${n + 8}" height="${n + 8}" fill="#fff"/>`,
  )
  let solid = ''
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (!mat.get(y, x)) continue
      if (style !== 'square' && ((x < 7 && (y < 7 || y >= n - 7)) || (x >= n - 7 && y < 7))) continue
      if (style === 'square' || mat.isReserved(y, x)) solid += `M${x} ${y}h1v1h-1z`
      else if (style === 'round') pieces.push(`<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".49"/>`)
      else pieces.push(`<rect x="${x}" y="${y}" width="1" height="1" rx=".24"/>`)
    }
  pieces.push(`<path d="${solid}"/>`)
  if (style !== 'square')
    for (const [x, y] of [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ]) {
      pieces.push(
        `<g transform="translate(${x} ${y})"><rect width="7" height="7" rx=".6"/><rect x="1" y="1" width="5" height="5" rx=".38" fill="#fff"/><rect x="2" y="2" width="3" height="3" rx=".72" fill="${palette.accent}"/></g>`,
      )
    }
  return pieces.join('') + '</g>'
}
function compose(d, c, m, style) {
  return d.shell
    .replace(/#[a-f0-9]{6}\b/g, (v) => c.replace[v] ?? v)
    .replace('@@CODE@@', symbol(d, c, m, style))
}
function raster(image, d, edge) {
  const canvas = document.createElement('canvas')
  const factor = edge / Math.max(d.width, d.height)
  canvas.width = Math.round(d.width * factor)
  canvas.height = Math.round(d.height * factor)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  return ctx
}
async function verify(image, d, expected) {
  const ctx = raster(image, d, 1600)
  const file = await new Promise((resolve) => ctx.canvas.toBlob(resolve, 'image/png'))
  if (!file) throw Error('PNG')
  const decoded = await createImageBitmap(file)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.drawImage(decoded, 0, 0)
  decoded.close()
  ctx.globalCompositeOperation = 'destination-over'
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  return (await matches(ctx, expected)) ? file : null
}
function note(hint = '') {
  text('note', hint || '内容只在本机处理，保留首尾空格。')
  $('note').classList.toggle('bad', !!hint)
}
function fail(message) {
  status('error', '未生成')
  note(message)
  text('notice', message)
  $('notice').hidden = false
  $('art').hidden = true
}
function update() {
  clearTimeout(task)
  const tick = ++rev
  proof = null
  $('saveSvg').disabled = $('savePng').disabled = true
  const payload = $('payload').value
  const expected = bytes.encode(payload)
  text('count', expected.length + ' / 72 字节')
  $('count').classList.toggle('bad', expected.length > 72)
  if (!designs.length) return
  const d = active(),
    c = paint(d),
    style = kind
  text('name', d.name)
  text('meta', `${d.width} × ${d.height} mm　·　${c.name}`)
  text('index', `${selected + 1} / ${designs.length}`)
  text('palette', c.name)
  Array.from($('styles').children).forEach((b, i) => press(b, i === selected))
  Array.from($('colors').children).forEach((b) => press(b, b.dataset.id === color))
  Array.from($('modules').children).forEach((b) => press(b, b.dataset.kind === style))
  note()
  if (!payload.trim()) return fail('请输入网址或文字')
  if (/[\ud800-\udfff]/u.test(payload)) return fail('文字中有不完整的字符，请重新输入')
  if (expected.length > 72) return fail('内容超过 72 字节，请缩短后再试')
  status('busy', '正在生成')
  $('notice').hidden = true
  $('art').classList.add('draft')
  task = setTimeout(async () => {
    let temp
    try {
      // Bounded mask alternatives. A failed attempt never unlocks downloads.
      for (const mask of [undefined, 2, 5, 0]) {
        if (tick !== rev) return
        const file = svgBlob(compose(d, c, encode(payload, mask), style))
        const img = new Image()
        temp = URL.createObjectURL(file)
        img.src = temp
        await img.decode()
        if (tick !== rev) return
        const png = await verify(img, d, expected)
        if (tick !== rev) return
        if (!png) {
          URL.revokeObjectURL(temp)
          temp = null
          continue
        }
        if (uri) URL.revokeObjectURL(uri)
        uri = temp
        temp = null
        $('art').src = uri
        $('art').hidden = false
        await $('art').decode()
        if (tick !== rev) return
        $('art').classList.remove('draft')
        proof = { svg: file, png, name: d.name + ' · ' + c.name + ' · ' + label[style] }
        $('saveSvg').disabled = $('savePng').disabled = false
        status('pass', '图面验读通过')
        return
      }
      if (tick === rev) fail('当前组合未读回，请换方格码点或缩短内容')
    } catch (e) {
      if (tick === rev) fail('图像生成或验读组件不可用，请刷新页面或换用新版浏览器')
    } finally {
      if (temp) URL.revokeObjectURL(temp)
    }
  }, 140)
}
function choose(i) {
  if (!designs.length) return
  selected = (i + designs.length) % designs.length
  color ??= active().tone
  update()
}
function download(blob, name) {
  const u = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = u
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(u), 30000)
}
$('saveSvg').onclick = () => {
  if (proof) download(proof.svg, proof.name + '.svg')
}
$('savePng').onclick = () => {
  if (proof) download(proof.png, proof.name + '.png')
}
const backgrounds = { overview: 'natural', finished: 'white' }
const viewName = () => (location.hash === '#finished' ? 'finished' : 'overview')
function setBackground(bg) {
  backgrounds[viewName()] = bg
  $('preview').dataset.bg = bg
  for (const b of $('papers').children) press(b, b.dataset.bg === bg)
}
function show() {
  const end = location.hash === '#finished'
  document.body.classList.toggle('final', end)
  setBackground(backgrounds[viewName()])
  press($('overview'), !end)
  press($('finished'), end)
  window.scrollTo(0, 0)
}
$('overview').onclick = () => {
  location.hash = 'overview'
}
$('finished').onclick = () => {
  location.hash = 'finished'
}
window.addEventListener('hashchange', show)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.isComposing && location.hash === '#finished') $('overview').click()
})
$('payload').oninput = update
$('prev').onclick = () => choose(selected - 1)
$('next').onclick = () => choose(selected + 1)
for (const b of $('modules').children)
  b.onclick = () => {
    kind = b.dataset.kind
    update()
  }
for (const b of $('papers').children) b.onclick = () => setBackground(b.dataset.bg)
function option(root, name, fn) {
  const b = document.createElement('button')
  b.title = name
  b.setAttribute('aria-label', name)
  b.onclick = fn
  $(root).append(b)
  return b
}
async function start() {
  const [core, response] = await Promise.all([import('./core.js'), fetch('./templates.json')])
  ;({ encode, matches } = core)
  const dummy = encode('https://vincejiang.com/badge/')
  if (!response.ok) throw Error()
  const items = await response.json()
  for (const [i, d] of items.entries()) {
    const b = option('styles', d.name, () => choose(i))
    const img = new Image()
    const src = URL.createObjectURL(
      svgBlob(
        compose(
          d,
          d.colors.find((x) => x.id === d.tone),
          dummy,
          'round',
        ),
      ),
    )
    img.onload = img.onerror = () => URL.revokeObjectURL(src)
    img.src = src
    img.alt = ''
    b.append(img)
  }
  for (const c of items[0].colors) {
    const b = option('colors', c.name, () => {
      color = c.id
      update()
    })
    b.dataset.id = c.id
    for (const v of c.swatches) {
      const part = document.createElement('i')
      part.style.backgroundColor = v
      b.append(part)
    }
  }
  designs = items
  choose(0)
}
show()
start().catch(() => fail('未能载入徽章样式，请刷新页面'))
