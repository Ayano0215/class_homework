let current = '',
  locked = false,
  reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
  tid = 0,
  handlers = new Map(),
  seq = 0,
  clean = [],
  tick = () => {},
  onKey = null
const art = (n) =>
  `<i class="ico" style="background-image:url(${A.icons});background-position:${((n % 4) * 100) / 3}% ${(Math.floor(n / 4) * 100) / 3}%"></i>`
const at = (x, y, html, style = '') => `<div class="at" style="--x:${x}%;--y:${y}%;${style}">${html}</div>`
function bind(f) {
  if (seq % 256 === 255) {
    let keep = new Set(all('[data-id]').map((n) => +n.dataset.id))
    for (let id of handlers.keys()) if (id < seq - 128 && !keep.has(id)) handlers.delete(id)
  }
  handlers.set(++seq, f)
  return `data-id="${seq}"`
}
function btn(label, f, cls = '', attrs = '') {
  let flip = cls == 'sign' ? 0 : cls == 'dark' ? 2 : label.replace(/<[^>]+>/g, '').length % 3
  let path = [
    'M4 6Q74 1 175 4L196 30L177 55Q95 52 4 56L7 36L2 32Z',
    'M6 3L195 6L192 24L197 27L193 54L10 56L3 37Z',
    'M2 12Q9 12 12 4Q101 6 187 3Q188 10 197 12L196 48Q189 48 187 55L15 54Q12 47 3 46Z',
  ][flip]
  return `<button type="button" class="${cls}" ${bind(f)} ${attrs}><svg class="plate" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="white" stroke="#222" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M20 10Q60 7 109 10M91 49L177 48M13 25l1 6" stroke="#666" stroke-width="1.1" fill="none"/></svg>${label}</button>`
}
const row = (...items) => '<div class="row">' + items.join('') + '</div>'
const opts = (list, val = 0) =>
  list.map((v, i) => `<option value="${i}" ${i == val ? 'selected' : ''}>${esc(v)}</option>`).join('')
const choose = (list, sel, f) =>
  row(...list.map((v, i) => btn(v, () => f(i), '', `aria-pressed="${i == sel}"`)))
function msg(t) {
  $('#toast').textContent = t
  clearTimeout(tid)
  tid = setTimeout(() => ($('#toast').textContent = ''), 3100)
}
function panel(title, html, kind = '', back = closePanel) {
  return `<article class="paper ${kind}"><header><h2>${title}</h2>${back ? btn('×', back, 'close', 'aria-label="關閉"') : ''}</header><section>${html}</section></article>`
}
let lastFocus
function modal(...args) {
  if (!layer.children.length) lastFocus = document.activeElement
  layer.className = ''
  app.inert = true
  layer.innerHTML = panel(...args)
  layer.firstChild.setAttribute('role', 'dialog')
  layer.querySelector('button')?.focus({ preventScroll: true })
}
function closePanel() {
  if (!layer.children.length) return
  layer.className = 'leaving'
  let old = layer.firstChild
  setTimeout(
    () => {
      if (old === layer.firstChild) {
        layer.replaceChildren()
        layer.className = ''
        app.inert = false
        lastFocus?.focus()
      }
    },
    reduce ? 1 : 255,
  )
}
document.addEventListener('click', async (e) => {
  let b = e.target.closest('[data-id]')
  if (!b || locked || b.disabled || b.closest('.leaving')) return
  let f = handlers.get(+b.dataset.id)
  if (!f || b.busy) return
  b.busy = true
  fx()
  try {
    await f(e, b)
  } catch (err) {
    console.error(err)
    msg(err.message)
  } finally {
    b.busy = false
  }
})
function listen(el, k, f, opt) {
  el.addEventListener(k, f, opt)
  clean.push(() => el.removeEventListener(k, f, opt))
}
function later(f, ms) {
  let id = setTimeout(f, ms)
  clean.push(() => clearTimeout(id))
}
function every(f, ms) {
  let id = setInterval(f, ms)
  clean.push(() => clearInterval(id))
}
function go(to, ...args) {
  if (locked) return
  locked = true
  msg('')
  $('#wipe').dataset.next = to
  $('#wipe').classList.add('go')
  setTimeout(
    () => {
      clean.splice(0).forEach((f) => f())
      handlers.clear()
      tick = () => {}
      onKey = null
      action = ''
      layer.innerHTML = ''
      layer.className = ''
      app.inert = false
      current = to
      lastMove = performance.now() / 1000
      if (S.created && places[to] && !S.places.includes(to)) {
        S.places.push(to)
        S.coins++
        eventLog('第一次到訪 ' + places[to])
      }
      app.innerHTML = ''
      try {
        routes[to](...args)
        nature()
      } catch (e) {
        console.error(e)
        msg(e.message)
      }
    },
    reduce ? 5 : 370,
  )
  setTimeout(
    () => {
      locked = false
      $('#wipe').classList.remove('go')
    },
    reduce ? 20 : 855,
  )
}
function scene(n) {
  return `<div class="scene ${n}" style="background-image:url(${A[n]})"></div>`
}
const places = {
  island: '島嶼地圖',
  discovery: '自然觀察所',
  home: '我的小屋',
  play: '遊樂森林',
  post: '心事郵局',
  sea: '星光海岸',

  journal: '旅行手帳',
  about: '關於小島',
}
function bar(back = 'island') {
  return `<nav>${btn(back == 'island' ? art(0) + ' 回島' : '‹ 返回', () => go(back))}${btn('目錄', menu)}</nav><div class="tools">${btn(art(1) + '<span class="hideSmall"> 手帳</span>', () => go('journal'), '', 'aria-label="旅行手帳"')}${btn('設定', settings)}</div>`
}
function menu() {
  modal(
    '島嶼索引',
    row(...Object.entries(places).map(([k, v], i) => btn('0' + (i + 1) + '　' + v, () => go(k)))),
  )
}
function settings() {
  modal(
    '旅行設定',
    row(
      btn(sound ? '音效開' : '音效關', () => {
        sound = !sound
        fx()
        settings()
      }),
      btn(reduce ? '恢復動態' : '減少動態', () => {
        reduce = !reduce
        document.body.classList.toggle('reduce', reduce)
        settings()
      }),
      ...(online
        ? [
            btn('我的後端資料', async () => {
              await saving
              location.href = '/data'
            }),
          ]
        : []),
      btn('關於小島', () => go('about')),
      btn(member ? '登出帳號' : '回到封面', async () => {
        if (member) {
          await saving
          await api('logout')
        }
        member = false
        S = fresh()
        go('coin')
      }),
    ) + `<p>${member ? '帳號存檔 · 伺服器' : '遊客進度只留在這個瀏覽器'}</p>`,
  )
}
document.addEventListener('keydown', (e) => {
  if (locked) return
  if (e.key == 'Escape' && layer.children.length) {
    e.preventDefault()
    let exit = layer.querySelector('.close')
    if (exit) exit.click()
    else closePanel()
    return
  }
  if (!layer.children.length && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) onKey?.(e)
})
function drag(el, move, end = () => {}, init = () => {}) {
  el.style.touchAction = 'none'
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId)
    el.dragging = true
    init(e)
    move(e)
  }
  el.onpointermove = (e) => {
    if (el.dragging) move(e)
  }
  el.onpointerup = (e) => {
    if (el.dragging) end(e)
    el.dragging = false
  }
  el.onpointercancel = () => (el.dragging = false)
}
