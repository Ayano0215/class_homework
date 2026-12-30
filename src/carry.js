// Player zero simulates all collisions. Partner sends controls, never a second clock.
function carryGame({ canvas, c, field, net, slot, count, keys, pad, stat, done, sync, send }) {
  const controls = $('#controls')
  pad([
    ['KeyA', '←'],
    ['KeyW', '↑'],
    ['KeyS', '↓'],
    ['KeyD', '→'],
    ['KeyF', '打'],
    ...(net
      ? []
      : [
          ['ArrowLeft', '←'],
          ['ArrowUp', '↑'],
          ['ArrowDown', '↓'],
          ['ArrowRight', '→'],
          ['Enter', '打'],
        ]),
  ])
  const buttons = all('#controls button')
  controls.classList.add('tandem')
  for (let n = 0; n < buttons.length; n += 5) {
    let strip = document.createElement('div')
    strip.innerHTML = '<b>' + (n || slot ? '青方' : '橙方') + '</b>'
    strip.append(...buttons.slice(n, n + 5))
    buttons[n + 4].setAttribute('aria-label', (n || slot ? '青方' : '橙方') + '攻擊')
    controls.append(strip)
  }
  field.parentElement.classList.add('carrying')
  const walls = [
    [306, 0, 75, 260],
    [558, 218, 64, 262],
    [758, 0, 58, 185],
  ]
  const fences = [
    [199, 181],
    [473, 74],
    [698, 233],
  ]
  const paths = [
    [382, 363, 65, 12],
    [469, 128, 18, 57],
    [780, 313, 55, 40],
  ]
  const bogs = [
    [481, 288],
    [691, 174],
  ]
  const zero = () => [0, 0, 0]
  const init = (level) => ({
    level,
    players: [
      [65, 202, 0],
      [65, 285, 0],
    ],
    life: 3,
    hurt: 0,
    reset: 0,
    clock: 0,
    foes: [2, 2, 3],
    wood: [2, 2, 2],
  })
  let state = init(0),
    remote = zero(),
    lastPacket = -9,
    friend = { shirt: 2, hat: 5, fur: 2, accessory: 0 }
  const host = !net || slot === 0
  const finite = (a, n) =>
    Array.isArray(a) && a.length === n && a.every((x) => Number.isFinite(x) && Math.abs(x) < 1e6)
  function recv(m) {
    if (m.left != null) {
      state = init(0)
      remote = zero()
      lastPacket = -9
    }
    if (!m.p) return
    if (m.p.finish === true && !host) {
      done(3)
      return
    }
    if (m.p.look) friend = m.p.look
    if (finite(m.p.axes, 3)) {
      remote = m.p.axes.map((x) => Math.sign(x))
      lastPacket = performance.now()
    }
    let s = m.p.state
    if (
      !host &&
      s &&
      [0, 1, 2].includes(s.level) &&
      finite([s.clock, s.hurt, s.life, s.reset], 4) &&
      finite(s.foes, 3) &&
      finite(s.wood, 3) &&
      Array.isArray(s.players) &&
      s.players.length === 2 &&
      s.players.every((v) => finite(v, 3))
    )
      state = s
  }
  function axes(blue) {
    const k = keys()
    const pair = (a, b) => Number(!!k[a]) - Number(!!k[b])
    return blue
      ? [pair('ArrowRight', 'ArrowLeft'), pair('ArrowDown', 'ArrowUp'), Number(!!k.Enter)]
      : [pair('KeyD', 'KeyA'), pair('KeyS', 'KeyW'), Number(!!(k.KeyF || k.Space))]
  }
  function mushroom(i) {
    const [x, y, w, h] = paths[i],
      t = state.clock * (1.5 + i * 0.18) + i
    return [x + sin(t) * w, y + Math.cos(t) * h]
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  function update(dt) {
    const s = state,
      n = s.level + 1
    if (s.reset > 0) {
      s.reset -= dt
      if (s.reset <= 0) state = init(s.level)
      return
    }
    s.clock += dt
    s.hurt = Math.max(0, s.hurt - dt)
    const input = [axes(false), net ? (performance.now() - lastPacket < 450 ? remote : zero()) : axes(true)]
    const obstacles = walls.slice(0, n)
    for (let i = 0; i < n; i++) if (s.wood[i]) obstacles.push([fences[i][0] - 12, fences[i][1] - 60, 24, 120])
    s.players.forEach((p, k) => {
      let q = s.players[1 - k],
        [dx, dy, atk] = input[k]
      let speed =
        ((bogs.slice(0, n - 1).some(([x, y]) => Math.hypot((p[0] - x) / 66, (p[1] - y) / 39) < 1)
          ? 82
          : 194) *
          dt) /
        Math.max(1, Math.hypot(dx, dy))
      const open = (x, y) =>
        Math.hypot(x - q[0], y - q[1]) < 154 &&
        ![0, 0.25, 0.5, 0.75, 1].some((f) =>
          obstacles.some(
            ([l, t, w, h]) =>
              Math.abs(x * f + q[0] * (1 - f) - l - w / 2) < w / 2 + 19 &&
              Math.abs(y * f + q[1] * (1 - f) - t - h / 2) < h / 2 + 19,
          ),
        )
      let x = clamp(p[0] + dx * speed, 23, 938),
        y = clamp(p[1] + dy * speed, 48, 455)
      if (open(x, p[1])) p[0] = x
      if (open(p[0], y)) p[1] = y
      p[2] = Math.max(0, p[2] - dt)
      if (atk && !p[2]) {
        p[2] = 0.46
        fx(356, 0.08)
        for (let i = 0; i < n; i++) {
          if (s.foes[i] && dist(p, mushroom(i)) < 110) s.foes[i]--
          if (
            s.wood[i] &&
            Math.hypot(p[0] - fences[i][0], Math.max(0, Math.abs(p[1] - fences[i][1]) - 60)) < 102
          )
            s.wood[i]--
        }
      }
    })
    const [a, b] = s.players
    const crate = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    for (let i = 0; i < n; i++) {
      if (!s.hurt && s.foes[i] && [a, b, crate].some((v) => dist(v, mushroom(i)) < 44)) {
        s.hurt = 1.25
        fx(104, 0.21)
        if (--s.life <= 0) {
          s.reset = 1.25
          return
        }
      }
    }
    if (a[0] > 874 && b[0] > 874) {
      if (n === 3) {
        send({ finish: true })
        done(3)
        return
      }
      state = init(n)
      fx(744)
    }
  }
  function oval(x, y, w, h, col, line = 0) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 7)
    c.fillStyle = col
    c.fill()
    if (line) {
      c.strokeStyle = '#633f30'
      c.lineWidth = line
      c.stroke()
    }
  }
  function fence(x, y, hp) {
    c.save()
    c.translate(x, y)
    for (let j = -2; j <= 2; j++) {
      c.fillStyle = '#7a472a'
      c.fillRect(-15, j * 23 - 9, 30, 21)
      c.fillStyle = hp > 1 ? '#bc8047' : '#eeaa55'
      c.fillRect(-13, j * 23 - 7, 26, 15)
      oval(1, j * 23, 3, 3, '#865637')
    }
    for (let k of [-1, 1]) {
      c.fillStyle = '#744e30'
      c.fillRect(k * 9 - 4, -59, 8, 120)
      c.fillStyle = '#edb46e'
      c.fillRect(k * 9 - 3, -56, 5, 114)
    }
    if (hp === 1) {
      c.strokeStyle = '#5f3326'
      c.lineWidth = 4
      c.stroke(new Path2D('M-16 -17L4 -5L-6 1L15 17'))
    }
    c.restore()
  }
  function foe(i) {
    const [x, y] = mushroom(i)
    c.save()
    c.translate(x, y)
    oval(0, 9, 30, 9, '#79482738')
    c.translate(0, -Math.abs(sin(state.clock * 5)) * 6)
    for (let j of [-1, 1]) oval(j * 11, 5 + j * sin(state.clock * 6) * 3, 9, 6, '#83513f', 3)
    oval(0, -8, 21, 19, '#ffedbc', 3)
    const top = new Path2D(
      'M-32 -20 C-33 -34 -19 -58 -6 -57 C15 -58 29 -37 32 -22 Q32 -10 0 -14 Q-31 -10 -32 -20Z',
    )
    c.fillStyle = ['#e1644b', '#a37abc', '#de883d'][i]
    c.fill(top)
    c.stroke(top)
    oval(-9, -42, 8, 7, '#ffecd2')
    oval(12, -29, 6, 5, '#ffecd2')
    oval(-21, -27, 4, 4, '#ffecd2')
    for (let j of [-1, 1]) oval(j * 8, -6, 2.7, 4, '#532b26')
    c.stroke(new Path2D('M-4 2 Q0 -3 4 2'))
    for (let k = 0; k < state.foes[i]; k++)
      oval(k * 11 - (state.foes[i] - 1) * 5.5, -68, 4, 4, '#d44e3f', 1.5)
    c.restore()
  }
  function draw(t) {
    const s = state,
      n = s.level + 1,
      [a, b] = s.players
    let width = innerWidth < innerHeight ? 580 : 960
    if (canvas.width !== width) {
      canvas.width = width
      field.style.aspectRatio = width + '/480'
    }
    c.setTransform(1, 0, 0, 1, -clamp((a[0] + b[0]) / 2 - 180, 0, 960 - width), 0)
    c.fillStyle = '#dfe8ae'
    c.fillRect(0, 0, 960, 480)
    c.lineCap = 'round'
    c.strokeStyle = '#f6dfab'
    c.lineWidth = 126
    c.stroke(new Path2D('M0 251 C210 235 220 353 327 351 S450 120 508 120 S695 297 780 310 L960 315'))
    for (let i = 0; i < n; i++) {
      const [x, y, w, h] = walls[i]
      c.fillStyle = '#548066'
      c.beginPath()
      c.roundRect(x, y, w, h, 23)
      c.fill()
      for (let j = 19; j < h; j += 30)
        oval(x + w / 2 + sin(j) * 6, y + j, 24, 17, j % 4 === 1 ? '#8db763' : '#76a654')
      if (s.wood[i]) fence(...fences[i], s.wood[i])
      if (i < n - 1) {
        const [bx, by] = bogs[i]
        oval(bx, by, 66, 39, '#b1855f')
        oval(bx - 22, by - 10, 20, 6, '#d6ac7c')
        oval(bx + 31, by + 6, 11, 4, '#d6ac7c')
      }
    }
    c.fillStyle = '#956344'
    c.fillRect(874, 0, 4, 480)
    c.font = 'bold 26px serif'
    c.fillText('終點', 890, 40)
    for (let i = 0; i < n; i++) if (s.foes[i]) foe(i)
    c.lineWidth = 6
    c.strokeStyle = '#805333'
    c.beginPath()
    c.moveTo(a[0], a[1])
    c.lineTo(b[0], b[1])
    c.stroke()
    const x = (a[0] + b[0]) / 2 - 21,
      y = (a[1] + b[1]) / 2 - 20
    c.fillStyle = s.hurt && sin(t * 30) > 0 ? '#ff8460' : '#efb268'
    c.strokeStyle = '#80472c'
    c.lineWidth = 4
    c.fillRect(x, y, 42, 40)
    c.strokeRect(x, y, 42, 40)
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 42, y + 40)
    c.moveTo(x + 42, y)
    c.lineTo(x, y + 40)
    c.stroke()
    s.players.forEach(([x, y, cd], k) => {
      let col = k ? '#168e90' : '#e67f33'
      oval(x, y + 6, 28, 10, col)
      if (cd > 0.19) {
        c.save()
        c.globalAlpha = reduce ? 0.65 : cd * 2
        c.lineWidth = 8
        c.strokeStyle = col
        c.beginPath()
        c.arc(x, y - 5, reduce ? 84 : 108 - (cd - 0.19) * 143, -1.4, 3.8)
        c.stroke()
        c.restore()
      }
      canvasPet(
        c,
        k === slot ? S : friend,
        cd > 0.21 ? 'happy' : inputMoving(k) ? 'run' : 'idle',
        t,
        x,
        y + 7,
        61,
      )
    })
    hudState()
  }
  function inputMoving(k) {
    return k === slot
      ? axes(false).slice(0, 2).some(Boolean)
      : net
        ? remote.slice(0, 2).some(Boolean)
        : axes(true).slice(0, 2).some(Boolean)
  }
  function hudState() {
    const s = state
    canvas.dataset.life = s.life
    canvas.dataset.level = s.level + 1
    canvas.dataset.wood = s.wood.join(',')
    canvas.dataset.foes = s.foes.join(',')
    canvas.dataset.x = s.players.map((p) => Math.round(p[0])).join(',')
    stat(
      count() < 2
        ? '等待朋友加入'
        : s.reset > 0
          ? '木箱受損，重試本關'
          : `第 ${s.level + 1}/3 關　木箱 ${s.life}/3　${net ? '按 F 攻擊' : 'F / Enter 攻擊'}`,
    )
  }
  tick = (t, dt) => {
    if (count() >= 2) {
      if (host) update(dt)
      if (net) sync(t, host ? { state, axes: axes(false) } : { axes: axes(false) })
    }
    draw(t)
  }
  return recv
}
