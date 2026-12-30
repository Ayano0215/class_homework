// Route data, terrain, hazards and mailbox logic adapted from the user's HillPostSky project.
const hillMaps = [
  [
    '風車草原',
    270,
    0.66,
    1.36,
    0.86,
    0.33,
    'D19A63',
    '64923E',
    'C5DD69',
    'BDE5AC',
    '碎石丘陵',
    0.22,
    0.2,
    29,
    9,
    [2060],
    72,
    1030,
    1450,
    -0.908978,
    -0.806541,
    0.695,
    [540, 1620],
    [],
    [],
  ],
  [
    '落日沙丘',
    350,
    0.92,
    1.62,
    0.98,
    0.39,
    'BF6041',
    '8F4738',
    'FFCE79',
    'FFC18E',
    '連環沙坡',
    0.34,
    0.21,
    34,
    10,
    [1560],
    76,
    1780,
    2260,
    -0.462467,
    -0.468596,
    0.716,
    [700, 2800],
    [1150],
    [],
  ],
  [
    '極光雪嶺',
    440,
    0.57,
    1.27,
    1.07,
    0.47,
    '606D9D',
    'B2C9F3',
    'F6FBFF',
    'C6C9FF',
    '陡坡山脊',
    1.93,
    0.21,
    39,
    11,
    [2540],
    76,
    1740,
    2260,
    -0.525414,
    -0.445656,
    0.729,
    [880, 3825],
    [1480, 3230],
    [],
  ],
  [
    '燈塔海灣',
    530,
    0.71,
    1.62,
    0.79,
    0.49,
    'B98861',
    '4D9D99',
    'FADE94',
    'A7E3D1',
    '海風雙坡',
    0.25,
    0.35,
    44,
    10,
    [4010],
    76,
    2480,
    2910,
    -0.430265,
    -0.467066,
    0.698,
    [695, 1060, 5035],
    [1800, 4530],
    [[3400, 3465]],
  ],
  [
    '櫻花小徑',
    630,
    1.14,
    0.37,
    0.8,
    0.55,
    '926054',
    'B9697B',
    'FFD3D8',
    'FFCEC8',
    '花間起伏',
    1.97,
    0.21,
    50,
    11,
    [4740],
    81,
    3800,
    4300,
    -0.343092,
    -0.308729,
    0.722,
    [765, 1260, 2765],
    [2130, 3410, 5960],
    [[5380, 5452]],
  ],
  [
    '茶山鐵道',
    730,
    0.44,
    1.39,
    0.98,
    0.49,
    '86543B',
    '528447',
    'D8DB7A',
    'C2DC91',
    '梯田短坡',
    0.92,
    0.25,
    55,
    11,
    [3120],
    81,
    2370,
    2940,
    -0.107443,
    -0.169863,
    0.747,
    [545, 4380, 5515, 6955],
    [1090, 3470, 4890, 6180],
    [[1700, 1780]],
  ],
  [
    '月光螢湖',
    840,
    0.82,
    1.8,
    0.9,
    0.28,
    '37496C',
    '487D94',
    '82EDDD',
    '9BE8D8',
    '湖畔波浪',
    0.33,
    0.58,
    61,
    11,
    [2200, 6590],
    81,
    1130,
    1590,
    -0.500023,
    -0.556407,
    0.709,
    [3360, 3915, 5275, 8165],
    [630, 2780, 4480, 6020, 7760],
    [[7040, 7125]],
  ],
  [
    '燈籠山城',
    960,
    0.62,
    1.14,
    0.94,
    0.49,
    '72463E',
    'A2593C',
    'FFBC74',
    'F3B375',
    '石階陡坡',
    2.09,
    0.24,
    66,
    11,
    [3460, 7560],
    81,
    5150,
    5710,
    -0.372776,
    -0.377958,
    0.743,
    [725, 1920, 4075, 5995, 9095],
    [1310, 3080, 4980, 6520, 8300],
    [
      [2480, 2569],
      [7040, 7129],
    ],
  ],
  [
    '熔岩海角',
    1090,
    1.08,
    1.74,
    0.86,
    0.43,
    '483953',
    'BF5547',
    'FFBE6E',
    'FFAC92',
    '火山斷嶺',
    0.41,
    0.42,
    72,
    12,
    [2690, 9320],
    84,
    5590,
    6190,
    -0.491185,
    -0.448169,
    0.757,
    [795, 2180, 3545, 5285, 8975, 10615],
    [1590, 3110, 4770, 6820, 7450, 10030],
    [
      [3990, 4085],
      [8320, 8415],
    ],
  ],
  [
    '雲頂郵局',
    1230,
    0.58,
    1.31,
    1.08,
    0.45,
    '83637E',
    '9A7895',
    'FFE3B7',
    'FFD085',
    '雲端長坡',
    1.93,
    0.26,
    78,
    12,
    [3020, 9330],
    84,
    8010,
    8650,
    -0.339095,
    -0.17003,
    0.771,
    [815, 2045, 2460, 5815, 7085, 11215, 11705],
    [1630, 3370, 5180, 6380, 7700, 8840, 10730],
    [
      [4200, 4300],
      [10070, 10170],
    ],
  ],
]
function raceMenu(choice, example, song) {
  choice.innerHTML = `<label>路線 <select id="option">${opts(
    hillMaps.map((r, j) => j + 1 + '　' + r[0] + '　' + (r[1] + 30) + ' m'),
    song,
  )}</select></label> <label>車身 <select id="bodyNo">${opts(['橘光郵車', '薄荷浪花', '櫻花快遞', '星夜露營'], S.van || 0)}</select></label>`
  function refresh() {
    let n = +$('#option').value,
      r = hillMaps[n],
      best = S.trips?.[n]
    example.innerHTML = `<div class="van" style="background-image:url(${A['route' + (n + 1)]})">${pet('hello')}<img alt="" src="${A['car' + (+$('#bodyNo').value + 1)]}"><i></i><i></i></div>`
    $('#goal').textContent =
      r[13] +
      ' 秒　' +
      r[24].length +
      ' 處斷崖　' +
      (best ? '最快 ' + best.seconds + ' 秒 · 信件 ' + best.mail + '/10' : '待送 10 封信')
  }
  choice.onchange = () => {
    S.van = +$('#bodyNo').value
    refresh()
  }
  refresh()
}
function hillGame(g) {
  const { finish, cv, c: ctx, hud, controls, song: selected } = g
  let r = hillMaps[selected],
    d = 0,
    v = 0,
    j = 0,
    u = 0,
    x = 180,
    count = 0,
    next = 1,
    active = {},
    note = 0,
    gate = 0,
    high = 0,
    hits = 0,
    ob = 0,
    flip = 0,
    flipStart = 0,
    state = 'run',
    race = false,
    left = r[13] * 1000,
    screenH = 450,
    bodyNo = 1 + (S.van || 0)
  controls.innerHTML = `<button id="brake">煞車</button><button id="jump">跳躍</button><button id="gas">油門</button>`
  g.field.insertAdjacentHTML('beforeend', '<strong id="roadTip"></strong>')
  function resetKeys() {
    active = {}
    controls.querySelectorAll('button').forEach((el) => el.classList.remove('held'))
  }
  function pedal(k, on) {
    if (on && g.paused()) return
    active[k] = on
    $('#' + k).classList.toggle('held', on)
    if (on && k === 'gas') race = true
    if (on && k === 'jump' && !j && !u && race) {
      const pad = r[24].some(([a]) => d >= a - 110 && d < a)
      u = pad ? 10.5 : 9
      if (pad && active.gas) v = Math.max(v, 9)
      fx(550)
    }
  }
  for (let button of controls.children)
    pressKey(
      button,
      () => pedal(button.id, true),
      () => pedal(button.id, false),
    )
  const keys = {
    ArrowUp: 'jump',
    Space: 'jump',
    KeyW: 'jump',
    ArrowRight: 'gas',
    KeyD: 'gas',
    ArrowLeft: 'brake',
    KeyA: 'brake',
  }
  for (let event of ['keydown', 'keyup'])
    listen(window, event, (e) => {
      let k = keys[e.code]
      if (!k || e.repeat || state !== 'run') return
      e.preventDefault()
      pedal(k, event === 'keydown')
    })
  cv.onpointerdown = () => pedal('jump', true)
  cv.onpointerup = () => pedal('jump', false)
  g.sleep = resetKeys
  listen(window, 'blur', resetKeys)
  function pic(name, cx, cy, w, h, a = 0) {
    let img = picture(name)
    if (!img.naturalWidth) return
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(a)
    ctx.drawImage(img, -w / 2, -h / 2, w, h)
    ctx.restore()
  }

  const sin = (a) => Math.sin((a * Math.PI) / 180),
    land = (q) => 196 + 26.32 * (r[4] * sin(r[2] * q) + r[5] * sin(r[3] * q) + r[12] * sin(r[11] * q)),
    avg = () => (y(d - 26) + y(d + 26)) / 2 - 17 - j,
    mail = () => y(next * r[1]) - (next % 2 ? 37 : 78)
  function y(q) {
    for (const [l, h] of r[24])
      if (q >= l && q < h) return land(l) + ((q - l) / (h - l)) * (land(h) - land(l))

    const a = r[17],
      b = r[18]
    if (q < a || q > b) return land(q)
    const f = (q - a) / (b - a)
    return 196 + 26.32 * (r[19] + (r[20] - r[19]) * f + 4 * r[21] * f * (1 - f))
  }
  function line(x1, y1, x2, y2, color, w) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.strokeStyle = color
    ctx.lineWidth = w
    ctx.stroke()
  }
  function bridge() {
    const a = r[17],
      b = r[18],
      x1 = x + a - d,
      x2 = x + b - d
    if (x1 > 825 || x2 < -15) return
    function cable(f) {
      return y(a + f * (b - a)) - 88 + 210 * f * (1 - f)
    }
    ctx.save()
    for (const f of [0, 1]) {
      const sx = f ? x2 : x1,
        sy = y(f ? b : a)
      line(sx, sy + 17, sx, sy - 98, '#50352c', 12)
      line(sx - 1, sy + 14, sx - 1, sy - 95, '#bc7441', 6)
      line(sx - 1, sy - 86, sx - 1, sy - 95, '#ffe7a8', 7)
    }
    for (let i = 0; i < 12; i++) {
      const f = i / 12,
        k = (i + 1) / 12,
        p = x1 + f * (b - a),
        q = x1 + k * (b - a)
      line(p, cable(f), q, cable(k), '#452e28', 3.5)
      line(p, cable(f), q, cable(k), '#bd8558', 1)
      line(p, cable(f), p, y(a + f * (b - a)), '#714534', 2)
    }
    for (let i = 0; i < 24; i++) {
      let f = i / 24,
        k = (i + 1) / 24,
        p = x1 + f * (b - a),
        q = x1 + k * (b - a),
        py = y(a + f * (b - a)),
        qy = y(a + k * (b - a))
      line(p - 0.5, py, q + 0.5, qy, '#502f2c', 16)
      line(p + 0.7, py, q - 0.7, qy, i % 2 ? '#ba6936' : '#d78b50', 11)
      line(p + 1, py - 5, q - 1, qy - 5, '#ffda91', 3)
      line(p + 3, py + 1, p + 5, py + 1, '#7c4432', 2)
    }
    ctx.restore()
  }
  function section(l, h) {
    if (l >= h) return
    ctx.beginPath()
    ctx.moveTo(l, 600)
    for (let i = l; i < h; i += 4) ctx.lineTo(i, land(d + i - x))
    ctx.lineTo(h, land(d + h - x))
    ctx.lineTo(h, 600)
    ctx.closePath()
    ctx.fillStyle = '#' + r[6]
    ctx.fill()
    ctx.lineJoin = 'round'
    for (let k = 0; k < 2; k++) {
      ctx.lineWidth = k ? 9 : 16
      ctx.strokeStyle = '#' + r[7 + k]
      ctx.stroke()
    }
  }
  let flock = [],
    birdIndex = 0,
    failKind = 0,
    fall = 0
  const endings = ['', '撞到低飛的橘鳥！', '跳起來撞到藍鳥了！', '掉進斷崖了！']
  const advice = [
    '',
    '橘鳥貼地飛，靠近時跳過牠。',
    '藍鳥高飛，留在地面就能通過。',
    '踩住油門，在黃箭頭上起跳。',
  ]
  function resetWings() {
    birdIndex = failKind = fall = 0
    const seed = 1 + Math.floor(Math.random() * 99)
    flock = r[23].map((pos, i) => ({
      at: pos + ((seed * 13 + 19 * (i + 1)) % 39) - 19,
      low: selected === 1 ? false : selected === 2 ? i % 2 === 0 : (i + 1 + seed) % 2 === 1,
    }))
  }
  function airDiff(b) {
    return (b.at - d) * 1.35 + 7 * sin((r[13] * 1000 - left) * 0.3)
  }
  function fail(n) {
    state = 'flip'
    failKind = n
    flipStart = performance.now()
    resetKeys()
  }
  function checkSky() {
    if (r[24].some(([l, h]) => l <= d && d < h) && j <= 0) {
      fail(3)
      return
    }
    const b = flock[birdIndex]
    if (!b) return
    let diff = airDiff(b)
    if (diff > 23) return
    if (b.low) {
      if (j < 19) fail(1)
      else birdIndex++
    } else if (j >= 16) fail(2)
    else if (diff <= -24) birdIndex++
  }
  function skyBird(b) {
    const delta = airDiff(b),
      xx = x + delta
    if (xx < -55 || xx > 842) return
    let ms = r[13] * 1000 - left,
      flap = 12 * sin(ms * 0.92),
      yy = land(d + delta) - (b.low ? 20 : 78) + 2 * sin(ms * 0.3)
    ctx.save()
    ctx.translate(xx, yy)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    const color = b.low ? '#ff7829' : '#188eec',
      light = b.low ? '#ffd556' : '#8ceaff',
      outline = '#172c43'
    function finish(c, w = 2) {
      ctx.fillStyle = c
      ctx.fill()
      if (w) {
        ctx.strokeStyle = outline
        ctx.lineWidth = w
        ctx.stroke()
      }
    }
    function circle(x, y, r, c, w = 0) {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 7)
      finish(c, w)
    }
    line(28, -4, 47, -4, '#fffcde', 2)
    line(25, 3, 36, 3, '#fffcde', 2)
    ctx.beginPath()
    ctx.moveTo(2, -3)
    ctx.lineTo(27, -13)
    ctx.lineTo(22, -2)
    ctx.lineTo(26, 5)
    ctx.lineTo(4, 6)
    ctx.closePath()
    finish(outline)
    ctx.beginPath()
    ctx.moveTo(-15, -5)
    ctx.lineTo(-26, 0)
    ctx.lineTo(-15, 4)
    ctx.closePath()
    finish('#ffcb29', 1.5)
    circle(-4, 0, 13, color, 2.5)
    circle(-6, 5, 6, '#fff9df')
    circle(-10, -4, 4, 'white')
    circle(-11, -4, 2, outline)
    ctx.beginPath()
    ctx.moveTo(-1, -2)
    ctx.quadraticCurveTo(8, flap - 11, 21, flap - 13)
    ctx.quadraticCurveTo(16, flap + 3, 9, 5)
    ctx.quadraticCurveTo(2, 8, -1, -2)
    finish(light, 2.5)
    ctx.restore()
  }
  function cliffs() {
    const breaks = [[r[17], r[18]], ...r[24]].sort((a, b) => a[0] - b[0])
    let cursor = -20
    for (const [a, b] of breaks) {
      const l = x + a - d,
        h = x + b - d
      section(cursor, Math.min(l, 840))
      cursor = Math.max(cursor, h)
    }
    section(cursor, 840)
    bridge()
    for (const [a, b] of r[24]) {
      const l = x + a - d,
        h = x + b - d
      if (l > 910 || h < -26) continue
      const sy = land(a),
        ey = land(b)
      ctx.save()
      ctx.lineCap = 'round'
      line(l, sy, l, sy - 39, '#50372e', 6)
      line(l, sy, l, sy - 39, '#ffcb45', 3)
      ctx.beginPath()
      ctx.moveTo(l, sy - 51)
      ctx.lineTo(l, sy - 29)
      ctx.lineTo(l - 29, sy - 41)
      ctx.closePath()
      ctx.fillStyle = '#ed5025'
      ctx.fill()
      line(l - 7, sy - 40, l - 16, sy - 40, '#fffce1', 3)
      for (let n = 1; n <= 3; n++) {
        const left = l - n * 23,
          y0 = land(a - n * 23) - 12
        for (const [color, w] of [
          ['#54382b', 8],
          ['#ffe264', 4],
        ]) {
          line(left - 6, y0 - 6, left, y0, color, w)
          line(left, y0, left - 6, y0 + 6, color, w)
        }
      }
      line(h, ey, h, ey - 30, '#144643', 6)
      ctx.fillStyle = '#80ffe6'
      ctx.beginPath()
      ctx.arc(h, ey - 31, 6, 0, 7)
      ctx.fill()
      ctx.restore()
    }
  }

  function scenery() {
    cliffs()
    for (let i = 0; i < r[22].length; i++) {
      const z = r[22][i],
        xx = x + z - d
      if (xx < -26 || xx > 835) continue
      ctx.save()
      ctx.translate(xx, y(z) - 6)
      ctx.rotate(Math.atan((y(z + 15) - y(z - 15)) / 30))
      function shape(color, p) {
        ctx.beginPath()
        for (let pt of p) ctx.lineTo(...pt)
        ctx.closePath()
        ctx.fillStyle = color
        ctx.fill()
      }
      if (i % 2 === 0) {
        shape('#3b4653', [
          [-21, 0],
          [-15, -19],
          [-1, -29],
          [14, -23],
          [21, -5],
          [18, 1],
        ])
        shape('#909ba3', [
          [-17, -3],
          [-12, -17],
          [-1, -25],
          [9, -20],
          [3, -6],
        ])
        shape('#dadfe2', [
          [-12, -17],
          [-1, -25],
          [9, -20],
          [-3, -17],
        ])
        shape('#65757d', [
          [9, -20],
          [17, -6],
          [4, -4],
        ])
      } else {
        shape('#793623', [
          [-14, 0],
          [-5, -30],
          [5, -30],
          [14, 0],
        ])
        shape('#f96625', [
          [-11, -2],
          [-3, -28],
          [3, -28],
          [11, -2],
        ])
        shape('#fff6c8', [
          [-8, -10],
          [-6, -17],
          [6, -17],
          [8, -10],
        ])
        line(-17, -1, 17, -1, '#532f27', 6)
      }
      ctx.restore()
    }
  }
  function impact() {
    if (ob < r[22].length && d + 26 >= r[22][ob]) {
      if (j < 16) {
        hits = 1
        state = 'flip'
        flipStart = performance.now()
        resetKeys()
        return
      }
      ob++
    }
  }
  function step(dt) {
    const slope = r[24].some(([l, h]) => d >= l && d < h) ? 0 : (y(d - 26) - y(d + 26)) / 52
    v = race
      ? Math.max(
          0,
          Math.min(
            r[14],
            v +
              dt *
                ((active.brake ? -1.35 : active.gas ? 0.53 - 0.052 * v : -0.12) -
                  0.88 * Math.min(0.5, slope)),
          ),
        )
      : 0
    d = Math.min(r[1] * 10 + 300, d + dt * v)
    if (j > 0 || u > 0) {
      j += dt * (u - 0.5 * (dt - 1))
      u -= dt
      if (j <= 0) {
        j = u = 0
      }
    }
    high = Math.max(high, v)
    if (gate < r[15].length && d >= r[15][gate]) {
      if (active.gas && !active.brake && Math.round(9 * v) > r[16]) {
        state = 'flip'
        flipStart = performance.now()
        resetKeys()
        return
      }
      gate++
      note = 0
    }
    impact()
    if (state === 'flip') return
    checkSky()
    if (state === 'flip') return
    if (next <= 10) {
      const dist = next * r[1] - d
      if ((next % 2 || j >= 12) && Math.abs(dist) <= 42 && Math.abs(mail() - avg() + 15) <= 26) {
        count++
        next++
      } else if (dist < -46) next++
    }

    if (d >= r[1] * 10 + 300) state = 'end'
  }
  function paint() {
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    pic('route' + (selected + 1), 405, screenH / 2, 810, screenH)
    ctx.translate(0, screenH * 0.617 - 196)
    scenery()
    for (const b of flock) skyBird(b)
    let end = r[1] * 10 + 300,
      fx = x + end - d,
      fy = y(end)
    ctx.fillStyle = '#264249'
    ctx.fillRect(fx - 2, fy - 89, 4, 89)
    ctx.fillStyle = '#ff6e49'
    ctx.beginPath()
    ctx.moveTo(fx, fy - 89)
    ctx.lineTo(fx + 45, fy - 77)
    ctx.lineTo(fx, fy - 64)
    ctx.fill()
    if (next <= 10) pic('post_letter', x + next * r[1] - d, mail(), 32, 22)

    for (const at of r[15]) {
      const sx = x + at - d,
        sy = y(at)
      if (sx < 830 && sx > -22) {
        ctx.fillStyle = '#203f49'
        ctx.fillRect(sx - 2, sy - 54, 4, 54)
        ctx.beginPath()
        ctx.arc(sx, sy - 57, 16, 0, Math.PI * 2)
        ctx.fillStyle = '#b73b25'
        ctx.fill()
        ctx.strokeStyle = '#fff7dc'
        ctx.lineWidth = 2
        ctx.stroke()
        ctx.fillStyle = '#fff'
        ctx.textAlign = 'center'
        ctx.font = 'bold 17px Arial'
        ctx.fillText(r[16], sx, sy - 51)
      }
    }
    let diff = r[15][gate] - d,
      cliff = r[24].find((a) => a[0] > d && a[0] - d < 220)
    let tip = !race
      ? '按住油門出發　·　方向鍵 → ↑ ←'
      : diff > 0 && diff < 420
        ? '前方限速 ' + r[16] + ' km/h，放油門'
        : cliff
          ? '黃箭頭處加速跳躍'
          : flock[birdIndex]?.at - d < 220
            ? flock[birdIndex].low
              ? '橘鳥，跳過去！'
              : '藍鳥，貼地通過'
            : r[22][ob] - d < 180
              ? '跳過路障'
              : ''
    $('#roadTip').textContent = tip
    ctx.save()
    ctx.translate(x + fall * 40, avg() - 17 - 19 * Math.sin(flip) + fall * fall * screenH)
    ctx.rotate(Math.atan((y(d + 26) - y(d - 26)) / 52) + flip)
    canvasPet(ctx, S, state === 'flip' ? 'shock' : j ? 'happy' : 'look', g.elapsed(), 20, 4, 39, { face: 1 })
    pic('car' + bodyNo, 0, 0, 84, 36)
    for (const q of [-26, 26]) pic('post_wheel', q, 17, 24, 24, d / 12)
    ctx.restore()
    hud.textContent = `${Math.floor(d / 10)} / ${end / 10} m　${Math.round(v * 9)} km/h　${Math.ceil(left / 1000)} 秒　信 ${count}/10`
    cv.dataset.meters = Math.floor(d / 10)
  }
  resetWings()
  let crash = 0
  g.frame = (_, dt) => {
    if (state === 'run' && race) {
      for (let units = dt * 25; units > 0 && state === 'run'; units -= 0.25) {
        let slice = Math.min(0.25, units)
        left -= slice * 40
        step(slice)
        if (left <= 0 && state === 'run') state = 'out'
      }
    }
    if (state === 'flip') {
      crash += dt
      const f = reduce ? 0 : Math.min(1, crash / 0.65)
      if (failKind === 3) {
        fall = f
        flip = f * 1.54
      } else flip = f * Math.PI
    }
    paint()
    if (state === 'end') {
      let seconds = +(r[13] - left / 1000).toFixed(2)
      S.trips ??= {}
      let prev = S.trips[selected]
      S.trips[selected] = {
        seconds: Math.min(prev?.seconds ?? Infinity, seconds),
        mail: Math.max(prev?.mail || 0, count),
      }
      finish(
        Math.round(d / 10 + count * 15 + left / 100),
        true,
        `${r[0]}　${seconds} 秒・信件 ${count}/10・最高 ${Math.round(high * 9)} km/h`,
      )
    } else if (state === 'out' || crash > 0.78)
      finish(
        Math.floor(d / 10),
        false,
        state === 'out'
          ? '送信時間到了'
          : advice[failKind] || (hits ? '靠近路障再起跳。' : '超過速限！經過測速牌時先放開油門。'),
      )
  }
}
