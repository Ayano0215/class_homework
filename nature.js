let paint = () => {},
  sparks = []
const point = (e) => [e.clientX, e.clientY]
addEventListener('pointermove', (e) => {
  look = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]
  lastMove = performance.now() / 1000
})
function burst(x, y, n = 12) {
  for (let i = 0; i < n; i++) sparks.push([x, y, Math.random() * 200 - 100, -Math.random() * 190 - 40, 1])
}
function nature() {
  if (current === 'discovery') {
    paint = () => {}
    return
  }
  let cv = document.createElement('canvas')
  cv.className = 'fx'
  app.append(cv)
  let c = cv.getContext('2d'),
    sky = current == 'sea',
    seed = Math.random() * 9
  let dust = Array.from({ length: 10 }, () => [Math.random(), Math.random(), Math.random() * 7])
  let wind = 0,
    fly = 0
  function size() {
    cv.width = innerWidth
    cv.height = innerHeight
  }
  size()
  listen(window, 'resize', size)
  every(() => {
    if (Math.random() < 0.65) wind = 3
    else fly = 5
  }, 7100)
  listen(app, 'pointerdown', (e) => {
    if (!e.target.closest('button,input,canvas,textarea,select,.paper')) burst(...point(e), 5)
  })
  paint = (t, dt) => {
    if (!cv.isConnected) app.append(cv)
    let w = cv.width,
      h = cv.height
    c.clearRect(0, 0, w, h)
    if (reduce) {
      sparks.length = 0
      return
    }
    wind = Math.max(0, wind - dt)
    fly = Math.max(0, fly - dt)
    c.fillStyle = sky ? '#fff8b2' : '#73aa71'
    dust.forEach(([x, y, d], i) => {
      let a = ((x * w + t * (4 + d) + sin(t + d) * 12) % (w + 40)) - 20,
        b = y * h + sin(t * 0.72 + d) * 14
      c.globalAlpha = 0.26 + 0.21 * sin(t + d)
      if (!sky && wind > 0 && i % 3 == 0) {
        c.save()
        c.translate(a, (b + t * 24) % h)
        c.rotate(sin(t + d) + d)
        c.beginPath()
        c.moveTo(-8, 0)
        c.quadraticCurveTo(0, -7, 9, 0)
        c.quadraticCurveTo(0, 6, -8, 0)
        c.fill()
        c.restore()
      } else c.fillRect(a, b, 2, 2)
      if (['sea', 'welcome', 'coin'].includes(current) && (sky || x < 0.43)) {
        c.save()
        c.fillStyle = 'white'
        c.globalAlpha = 0.5 + 0.45 * sin(t * 2 + d)
        c.fillRect(a, h * ((sky ? 0.66 : 0.68) + y * 0.11), 5 + 8 * sin(t + d), 1.4)
        c.restore()
      }
    })
    c.globalAlpha = 1
    if (fly && !['home', 'studio', 'post', 'journal', 'login'].includes(current)) {
      c.save()
      c.translate(w * (1 - fly / 5), h * 0.31 + sin(t * 3) * 27)
      c.scale(1, Math.cos(t * 13))
      c.beginPath()
      c.moveTo(-18, -7)
      c.quadraticCurveTo(-5, -8, 0, 3)
      c.quadraticCurveTo(7, -8, 21, -10)
      c.quadraticCurveTo(7, 0, 0, 6)
      c.fill()
      c.restore()
    }
    sparks = sparks.filter((p) => {
      p[4] -= dt
      p[0] += dt * p[2]
      p[1] += dt * p[3]
      p[3] += 300 * dt
      c.globalAlpha = Math.max(0, p[4])
      c.fillRect(p[0], p[1], 3, 4)
      return p[4] > 0
    })
    c.globalAlpha = 1
  }
}
let prev = 0
function frame(ms) {
  let t = ms / 1000,
    dt = Math.min(0.05, t - prev)
  prev = t
  requestAnimationFrame(frame)
  if (!layer.children.length || current === 'network') tick(t, dt)
  paint(t, dt)
  all('.pet').forEach((el) => {if(el.parentElement.style.visibility!=='hidden')animatePet(el, reduce ? 1 : t)})
}
function foliage(seed = 1) {
  let paths = ''
  for (let i = 0; i < 22; i++) {
    let x = 12 + i * 14,
      y = 115 + sin(i * seed) * 26 - Math.sin((i / 22) * Math.PI) * 51,
      r = sin(i * 2.3) * 45
    paths += `<g transform="translate(${x} ${y}) rotate(${r})"><path stroke="#48715b" stroke-width="2.4" fill="${['#a2d189', '#c5e493', '#6fbc8e'][i % 3]}" d="M0 84Q-36 49 -4 0Q30 31 0 84Z"/><path fill="none" stroke="#498364" d="M0 82Q5 50 -3 14M0 62L-11 40M0 49L9 32M2 68L10 53"/></g>`
  }
  return `<svg viewBox="0 0 330 182"><path fill="#acd988" d="M0 180Q160 49 330 180Z"/>${paths}</svg>`
}
