/* Quokka Island · 2D cutout rig. All anchors in a 240 x 275 artboard.
   Paths are sampled in local bone space, so the chalk edge travels with the part. */
const motion = { breath: 2.48, walk: 8.6, run: 13.7, ear: 9, pan: 6, speed: 355, gravity: 1350, grain: 0.87 }
const furColors = ['#ce9b7a', '#e6bf92', '#c4ac9e', '#a18777']
const garments = {
  fur: ['暖棕', '蜂蜜', '奶茶', '栗子'],
  shirt: [
    '不穿上衣',
    '海錨衫',
    '藍圍巾',
    '海風條紋',
    '丹寧吊帶',
    '森林綠衫',
    '郵差制服',
    '莓紅衫',
    '雪日圍巾',
    '雛菊背心裙',
    '檸檬雨衣',
    '池塘帽衫',
    '水手上衣',
    '草莓格紋裙',
    '晚安睡衣',
    '咖啡圍裙',
    '丁香開襟衫',
  ],
  hat: [
    '無頭飾',
    '郵差帽',
    '紅尖帽',
    '緞帶',
    '耳機',
    '小花',
    '藍毛帽',
    '兔耳罩',
    '紅莓貝雷帽',
    '青蛙漁夫帽',
    '野餐草帽',
    '櫻桃髮夾',
    '小嫩芽',
    '星夜睡帽',
    '麵包師帽',
    '花邊頭巾',
  ],
  accessory: ['無配件', '圓眼鏡', '焦糖小包', '領結', '星星別針', '相機', '小花胸針', '檸檬領巾', '愛心眼鏡'],
}
const Q2 = (() => {
  const tau = 2 * Math.PI,
    s = Math.sin,
    cos = Math.cos,
    rad = Math.PI / 180
  const min = Math.min,
    max = Math.max,
    mix = (a, b, f) => a + (b - a) * f
  const clamp01 = (x) => min(1, max(0, x)),
    ease = (x) => clamp01(x) ** 2 * (3 - 2 * clamp01(x))
  const wave = (a, b, x) => ease((x - a) / (b - a))
  const styles = [
    ['野餐日', 'hello', 0, 9, 10, 0],
    ['等雨停', 'wish', 2, 10, 9, 0],
    ['數星星', 'sleep', 1, 14, 13, 0],
    ['草莓牛奶', 'shy', 0, 13, 11, 0],
    ['池塘散步', 'walk', 0, 11, 12, 2],
    ['碼頭見', 'happy', 2, 12, 0, 0],
    ['烤麵包', 'eat', 0, 15, 14, 0],
    ['午後書店', 'look', 1, 16, 8, 1],
    ['送你花', 'flowers', 0, 4, 15, 0],
    ['島嶼郵差', 'post', 0, 6, 1, 2],
    ['給妳一顆心', 'heart', 2, 2, 3, 0],
    ['聽海', 'idle', 0, 3, 4, 5],
    ['最初的笑臉', 'hello', 0, 0, 0, 0],
  ]
  const actions = {
    hello: '揮揮手',
    wish: '小期待',
    idle: '呼吸',
    blink: '眨眼',
    look: '左右張望',
    walk: '走路',
    run: '跑步',
    jump: '跳躍',
    land: '落地',
    interact: '接信',
    happy: '開心',
    shock: '嚇一跳',
    sleepy: '打瞌睡',
    sleep: '睡覺',
    eat: '吃葉子',
    curious: '好奇',
    shy: '害羞',
    comfort: '陪伴',
    mad: '拒吃',
    heart: '抱心',
    post: '郵差',
    camera: '拍照',
    snow: '捧雪球',
    flowers: '送花',
  }
  const duration = {
    walk: tau / motion.walk,
    run: tau / motion.run,
    blink: 1.2,
    jump: 0.95,
    land: 0.55,
    interact: 1.6,
    shock: 1.35,
    happy: 1.4,
    eat: 2.25,
    shy: 2.9,
    comfort: 3.3,
    post: 3.2,
    flowers: 3.1,
    heart: 3.6,
    camera: 2.6,
    snow: 3.7,
    look: 4.3,
    sleepy: 4.4,
    sleep: 5.5,
    mad: 1.6,
    curious: 2.4,
    hello: 2.8,
    wish: 2.4,
    idle: 5.2,
  }
  const cache = new Map()
  function chalk(d, weight) {
    let key = weight + ' ' + d
    if (cache.has(key)) return cache.get(key)
    let a = d.match(/[A-Z]|-?(?:\d+\.)?\d+/g),
      i = 0,
      x = 0,
      y = 0,
      out = '',
      seed = 731
    const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5
    const point = (x, y) => Math.round(10 * x) / 10 + ' ' + Math.round(10 * y) / 10
    while (i < a.length) {
      let op = a[i++]
      if (op === 'Z') {
        out += 'Z'
        continue
      }
      if (op === 'M') {
        x = +a[i++]
        y = +a[i++]
        out += 'M' + point(x, y)
        continue
      }
      let q = op === 'Q',
        c = op === 'C',
        u = +a[i++],
        v = +a[i++],
        r = c ? +a[i++] : u,
        h = c ? +a[i++] : v,
        ex = q || c ? +a[i++] : u,
        ey = q || c ? +a[i++] : v
      let n = Math.max(
        2,
        Math.ceil((Math.hypot(x - u, y - v) + Math.hypot(u - r, v - h) + Math.hypot(r - ex, h - ey)) / 1.8),
      )
      for (let j = 1; j <= n; j++) {
        let f = j / n,
          g = 1 - f
        let at = (a, b, c1, d1) =>
          (c
            ? g ** 3 * a + 3 * g * g * f * b + 3 * f * f * g * c1 + f ** 3 * d1
            : q
              ? g * g * a + 2 * g * f * b + f * f * d1
              : g * a + f * d1) + (j === n ? 0 : (rnd() + rnd() * 0.55) * weight * motion.grain)
        out += 'L' + point(at(x, u, r, ex), at(y, v, h, ey))
      }
      x = ex
      y = ey
    }
    const path = { d: out, p: new Path2D(out) }
    cache.set(key, path)
    return path
  }
  const inks = new Map()
  function paint(cv, p = {}, mode = 'idle', t = 0, opts = {}) {
    let c = cv.getContext('2d'),
      ratio = cv.width / 240,
      record = opts.svg,
      svg = '',
      joints = [],
      lines = [],
      depth = 0
    const pad = cv.height / ratio - 275
    c.setTransform(ratio, 0, 0, ratio, 0, pad * ratio)
    c.clearRect(0, -pad, 240, 275 + pad)
    // Keep a stable local frame for every joint through a change of action.
    function smooth(name, val, rate = 19, angle = false) {
      if (!opts.state) return val
      let prev = opts.state[name] ?? val,
        delta = val - prev
      if (angle) delta = (((delta % 360) + 540) % 360) - 180
      return (opts.state[name] = prev + delta * (1 - Math.exp(-rate * opts.dt)))
    }
    c.lineCap = c.lineJoin = 'round'
    function open(name, x = 0, y = 0, a = 0, sx = 1, sy = 1, ox = 0, oy = 0) {
      if (opts.state && /^(chest|ear-|fringe|hat|head|features|root|foot-)/.test(name)) {
        let rate =
          name === 'fringe'
            ? 12
            : name === 'hat'
              ? 22
              : name.startsWith('ear')
                ? 25
                : name === 'root'
                  ? 38
                  : 32
        a = smooth(name + 'a', a, rate, true)
        if (name === 'head' || name === 'features' || name === 'chest' || name === 'root') {
          x = smooth(name + 'x', x, rate)
          y = smooth(name + 'y', y, rate)
          sy = smooth(name + 's', sy, rate)
        }
      }
      c.save()
      c.translate(x, y)
      c.rotate(a * rad)
      c.scale(sx, sy)
      c.translate(-ox, -oy)
      if (record)
        svg += `<g id="${name}" transform="translate(${x} ${y}) rotate(${a}) scale(${sx} ${sy}) translate(${-ox} ${-oy})">`
      depth++
    }
    function close() {
      c.restore()
      if (record) svg += '</g>'
      depth--
    }
    function draw(color, d, stroke = 0, weight = 1.32) {
      let path = chalk(d, weight)
      if (stroke) {
        c.strokeStyle = color
        c.lineWidth = stroke
        c.stroke(path.p)
      } else {
        c.fillStyle = color
        c.fill(path.p)
      }
      if (record)
        svg += `<path d="${path.d}" ${stroke ? `fill="none" stroke="${color}" stroke-width="${stroke}"` : `fill="${color}"`}/>`
    }
    function imageLayer(url, path) {
      if (!/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(url)) return
      if (!inks.has(url)) {
        if (inks.size > 10) inks.clear()
        let im = new Image()
        im.src = url
        inks.set(url, im)
      }
      let im = inks.get(url)
      if (im.naturalWidth) {
        c.save()
        c.clip(chalk(path, 1.32).p)
        c.drawImage(im, 0, 0, 240, 275)
        c.restore()
      }
      if (record) svg += `<image href="${url}" width="240" height="275"/>`
    }
    function chain(...pts) {
      if (!opts.bones) return
      let m = c.getTransform(),
        l = pts.map(([x, y]) => [(x * m.a + y * m.c + m.e) / ratio, (x * m.b + y * m.d + m.f) / ratio - pad])
      joints.push(...l)
      lines.push(l)
    }
    let hat = +p.hat || 0,
      shirt = +p.shirt || 0,
      age = +p.age || 0
    const postal = mode === 'post' || opts.post,
      m = mode || 'idle'
    const acc = mode === 'camera' && +p.accessory === 5 ? 0 : +p.accessory || 0
    const fur = age === 3 ? '#dba183' : furColors[p.fur] || furColors[0]
    const paper = p.fur === 2,
      honey = p.fur === 1,
      hello = m === 'hello',
      wish = m === 'wish'
    const ink = paper ? '#332623' : honey ? '#412b21' : '#684636',
      edge = paper ? '#42312d' : honey ? fur : '#996747'
    function line(path, w = 1.65) {
      if (!honey) draw(edge, path, paper ? w * 1.3 : w, 0.62)
    }
    function fill(path) {
      draw(fur, path, 0, honey ? 1.8 : 0.65)
    }
    const red = '#b02d31',
      ocean = '#275467',
      gold = '#edbc60',
      green = '#315637',
      snow = '#fffefd'
    const cream = '#fff1cd',
      cocoa = '#704735',
      leaf = '#56815b',
      coral = '#d9584f'
    const fabric =
      [
        fur,
        '#497a92',
        fur,
        '#fff2d6',
        '#58829c',
        '#649069',
        '#335975',
        '#cb605a',
        '#ffedda',
        '#ecb046',
        '#f9c651',
        '#8eb985',
        '#fff1d4',
        '#ef9d96',
        '#91abc6',
        '#a26b4e',
        '#be9aba',
      ][shirt] || fur
    const trim =
      [
        fur,
        '#335774',
        fur,
        '#436a81',
        '#395d76',
        '#416b4e',
        '#243f59',
        '#994540',
        '#b15149',
        '#b17b35',
        '#bf8532',
        '#567857',
        '#39577a',
        '#b6545a',
        '#58799b',
        '#714732',
        '#845b83',
      ][shirt] || ink
    const scarf = shirt === 2 || shirt === 8
    const sleeve = [4, 9, 13, 15].includes(shirt) ? cream : fabric
    function patch(c, path, stroke = cocoa, w = 1.55) {
      draw(c, path, 0, 0.5)
      if (stroke) draw(stroke, path, w, 0.5)
    }
    function dot(x, y, r, c) {
      open('dot-' + ++part, x, y, 0, r / 5, r / 5)
      draw(c, 'M-5 0C-5 -7 5 -7 5 0C5 7 -5 7 -5 0Z', 0, 0.25)
      close()
    }
    let part = 0
    function star(x, y, k, col = cream) {
      open('star-' + ++part, x, y, 8, k, k)
      draw(col, 'M0 -10L3 -3L10 -2L5 3L6 10L0 6L-7 9L-5 2L-10 -3L-3 -4Z', 0, 0.48)
      close()
    }
    function bow(x, y, k, col) {
      open('bow-' + ++part, x, y, 0, k, k)
      patch(col, 'M0 -4Q-21 -18 -18 -5Q-23 14 -11 10L0 5L13 10Q21 11 18 -5Q19 -17 0 -4Z')
      patch(col, 'M-5 -4Q0 -8 5 -4L5 4Q0 7 -5 4Z')
      close()
    }
    let u = opts.u ?? (t / (duration[m] || 3)) % 1,
      breath = s(motion.breath * t),
      phase = u * tau
    let run = m === 'run',
      walking = m === 'walk' || run,
      playing = m === 'happy',
      flower = m === 'flowers',
      heart = m === 'heart',
      photo = m === 'camera',
      snowball = m === 'snow',
      shy = m === 'shy',
      eat = m === 'eat',
      sleep = m === 'sleep',
      nap = m === 'sleepy',
      curious = m === 'curious',
      sur = m === 'shock',
      comfort = m === 'comfort'
    const weight = opts.weight ?? 1
    let sit = smooth('seat', sleep || snowball || m === 'sit' ? 1 : comfort ? wave(0.03, 0.42, u) : 0, 12)
    let step = walking ? s(phase) : 0,
      air = playing ? (u * 2) % 1 : u,
      windup = air < 0.2 ? s((Math.PI * air) / 0.2) : 0
    let jumping = m === 'jump' || playing,
      fall = clamp01((air - 0.2) / 0.54)
    let lift = jumping ? 4 * fall * (1 - fall) : 0
    let sink = jumping
      ? windup * 0.86 + (air > 0.74 ? Math.max(0, s(((air - 0.74) / 0.26) * Math.PI * 1.2)) : 0)
      : m === 'land'
        ? s(Math.PI * min(1, u * 1.55))
        : 0
    let height =
      lift * (playing ? 18 : 24) +
      (walking ? (run ? 13 : 5) * Math.abs(cos(phase)) : 0) +
      (sur ? 14 * s(Math.PI * min(1, u * 2)) : 0)
    let sx = opts.face || 0,
      sy = opts.pitch || 0,
      back = !!opts.back
    let angle = flower ? -8 : heart ? 5 : postal ? -4 : run ? 9 : m === 'walk' ? 3 : 0
    let tilt = curious
      ? -16 * wave(0.02, 0.27, u)
      : sleep
        ? 18
        : nap
          ? 13 * (0.5 - 0.5 * cos(phase))
          : shy
            ? -7
            : flower
              ? -4
              : heart
                ? -9
                : postal
                  ? -6
                  : 0
    if (hello) {
      tilt = 10 + 3 * s(phase)
      angle = 3 + 1.7 * s(phase)
    }
    if (wish) {
      tilt = -4 + 2 * s(phase)
      angle = 0
    }
    let glance = m === 'look' ? s(phase) : opts.lookX || 0
    let faceX = glance * 6 + sx * 10 + (walking ? 8 : 0) + (m === 'mad' ? s(phase * 3) * 7 : 0)
    let darkEye = sleep || (nap && cos(phase) < -0.15)
    let blink =
      m === 'blink' ? Math.abs(u - 0.5) < 0.074 : duration[m] > 2 && Math.abs(u - 0.79) < 0.055 / duration[m]
    let shiver = sur ? 2.5 * s(phase * 4) * (1 - u) : 0
    let sway = walking ? step * 4 : flower ? s(phase) * 2 : 2 * s(t * 1.3)
    let earKick = t % 3.98 < 0.34 ? s((t % 3.98) * 18.48) * motion.ear : 0
    let bob = height - sink * 12,
      flip = opts.flip ? -1 : 1
    let waist = 210 + sit * 21 - bob
    if (opts.shadow !== false) {
      open('ground', 120, 257, 0, (1 + sit * 0.36) * (1 - 0.18 * lift), 1)
      draw('#3e342934', 'M-58 1C-54 -7 -11 -11 28 -8C74 -5 71 6 32 9C4 11 -61 10 -58 1Z')
      close()
    }
    open('root', 120 + sway, waist, 0, flip, 1, 120, 210)
    chain([120, 210], [120, 138], [120, 83])
    if (back || run || opts.side || m === 'curious') {
      open('tail', 120, 216, -8 + step * 14 + 7 * s(2.2 * t), 1, 1)
      draw(
        '#926346',
        back
          ? 'M-9 -7Q3 -14 8 -4C13 16 35 17 36 30Q31 35 21 29Q-10 19 -9 -7Z'
          : 'M-24 -8Q-40 15 -72 9C-86 5 -94 10 -91 14C-84 24 -49 27 -27 16L-13 0Z',
      )
      close()
    }
    // Two links meet at the knee. The toe stays at the contact line in stance.
    function leg(side) {
      let right = side > 0,
        id = right ? 'R' : 'L',
        fx = 120 + side * (28 + sit * 36),
        fy = 245 - 19 * sit
      let rot = side * 7,
        extension = side * step
      if (walking) {
        fx = 120 + side * 9 + extension * (run ? 46 : 32)
        const flight = max(0, side * cos(phase))
        const push = max(0, -extension)
        rot = extension < 0 ? push * (run ? 49 : 36) : -extension * 13
        rot += flight * (run ? 23 : 10)
        // Keep the lowest point of the planted sole on the floor.
        const rr = rot * rad
        fy =
          257 -
          1.5 +
          height -
          flight * (run ? 41 : 27) -
          max(20 * Math.sin(rr) + 11 * Math.cos(rr), -4 * Math.sin(rr) + 10 * Math.cos(rr))
      } else if (flower || heart) {
        let up = flower ? right : !right
        fx = up ? (right ? 190 : 49) : right ? 132 : 103
        fy = up ? 214 : 245
        rot = up ? side * -74 : 10
      } else {
        fx += side * lift * 13
        fy -= lift * (right ? 2 : 11)
        fy -= sink * 12
        rot -= side * (sit * 62 + lift * 33)
      }
      let x = 120 + side * 26,
        y = 199
      fx = smooth(id + 'fx', fx, 43)
      fy = smooth(id + 'fy', fy, 43)
      let knee = [mix(x, fx, 0.57) + side * (7 + sit * 9) + (walking ? 9 : 0), mix(y, fy, 0.47) - sit * 6]
      chain([x, y], knee, [fx, fy])
      open(
        'thigh-' + id,
        x,
        y,
        Math.atan2(y - knee[1], x - knee[0]) / rad + 90,
        1,
        Math.hypot(knee[0] - x, knee[1] - y) / 28,
      )
      fill('M-27 -7C-23 -23 15 -28 25 -6Q31 12 18 31Q3 40 -17 32C-25 27 -29 11 -27 -7Z')
      close()
      open(
        'shin-' + id,
        knee[0],
        knee[1],
        Math.atan2(knee[1] - fy, knee[0] - fx) / rad + 90,
        1,
        Math.hypot(fx - knee[0], fy - knee[1]) / 25,
      )
      fill('M-16 -6C-14 -18 12 -18 16 -7Q20 11 9 23Q0 29 -10 25Q-17 14 -16 -6Z')
      close()
      open('foot-' + id, fx, fy + 1.5, rot, walking ? 0.74 : side * 0.74, 0.84)
      draw(ink, 'M-11 -4C-15 4 -9 13 -3 13Q8 15 25 13C34 11 31 3 24 1C16 -1 3 -9 -11 -4Z', 0, 0.64)
      close()
    }
    leg(-1)
    leg(1)
    open(
      'chest',
      120,
      210,
      angle + step * 2,
      1 + 0.048 * sink + 0.055 * sit,
      1 + breath * 0.012 - 0.097 * sink + 0.032 * lift - 0.13 * sit - (sleep ? 0.12 : 0),
      120,
      210,
    )
    let body =
      'M80 106C55 124 52 149 50 173Q44 206 60 225C73 249 157 250 176 227C198 204 190 144 162 111Q130 86 80 106Z'
    fill(body)
    line(body)
    line('M51 172L48 180M186 174L189 179', 1.1)
    // A single front panel follows the chest joint. Sleeve caps overlap its shoulder seam.
    let top =
      'M79 115Q54 125 49 172Q45 197 49 216Q118 236 190 216Q195 189 188 160Q183 128 160 115Q120 126 79 115Z'
    let hem = 'M49 216Q118 236 190 216'
    if (shirt === 9 || shirt === 13) {
      top = 'M77 115Q56 119 53 157Q51 182 42 222Q118 244 198 222Q190 184 187 157Q182 122 162 115Z'
      hem = 'M42 222Q118 244 198 222'
    }
    if (shirt && shirt !== 2) {
      open('coat')
      patch(fabric, top, trim, 1.85)
      if (shirt === 3) {
        for (let y of [156, 176, 196, 214]) {
          open('sea-' + y, 120, y)
          draw('#578399', 'M-65 -5Q-3 9 65 -5L65 2Q0 16 -65 2Z', 0, 0.5)
          close()
        }
      }
      if (shirt === 13) {
        for (let y of [163, 188, 213]) {
          open('weft-' + y, 120, y)
          draw('#ffcbc0', 'M-66 -4Q0 6 66 -4L66 2Q0 12 -66 2Z')
          close()
        }
        for (let x of [72, 96, 120, 144, 168]) {
          open('warp-' + x, x, 180, (120 - x) * 0.16)
          draw('#ffe0c1a8', 'M-4 -43L4 -43L4 45L-4 45Z')
          close()
        }
      }
      if ([4, 9, 15].includes(shirt)) {
        patch(cream, 'M71 123Q121 101 169 123L173 159Q126 173 66 159Z', trim)
        patch(fabric, 'M78 124L90 122L96 155L144 155L150 122L162 125L155 166Q120 173 85 166Z', trim)
        for (let x of [91, 149]) dot(x, 155, 3.4, gold)
      }
      if (shirt === 14) {
        for (let [x, y] of [
          [72, 164],
          [104, 185],
          [153, 167],
          [165, 208],
          [83, 209],
          [137, 205],
        ])
          star(x, y, 0.57, '#ffedb1')
      }
      if (!back) {
        if (shirt === 1) {
          draw(
            cream,
            'M120 175C107 175 112 162 120 163C128 162 132 175 120 175L120 199M106 181L134 181M101 188Q120 211 139 188M100 195L101 187L109 189M131 189L139 187L140 195',
            3.4,
            0.4,
          )
        }
        if (shirt === 4 || shirt === 15) {
          patch(shirt === 4 ? '#729cb3' : '#c18a60', 'M96 174Q120 178 144 174L142 198Q120 212 98 198Z', trim)
          if (shirt === 15) {
            draw(cream, 'M110 183L128 183Q130 196 119 196Q109 196 110 183Z')
            draw(cream, 'M128 185Q138 184 133 190L128 191', 1.9)
          } else draw(cream, 'M102 181Q121 185 138 181', 1.4)
        }
        if ([5, 7, 9].includes(shirt)) {
          if (shirt === 9) {
            draw(
              leaf,
              'M121 205Q122 191 119 184M120 198Q106 197 107 190Q115 190 120 198M121 201Q129 191 136 195Q132 201 121 201',
              2.1,
            )
            daisy(119, 178, -12, 0.61)
          } else if (shirt === 5) {
            draw('#e0ebaa', 'M115 196C101 176 122 165 136 164Q142 191 115 196Z')
            draw(trim, 'M111 200L132 171M120 189L120 179M124 183L131 183', 1.8)
          } else patch('#ffd1ba', 'M120 173C102 154 92 180 120 196C150 178 136 154 120 173Z', trim)
        }
        if ([6, 10, 14, 16].includes(shirt)) {
          draw(trim, 'M118 144Q120 183 120 220', 1.6, 0.35)
          for (let y of [164, 184, 204]) dot(125, y, 3.1, shirt === 6 ? gold : cream)
          if (shirt === 6) draw(cream, 'M86 170L105 171L104 184L86 183ZM86 170L95 177L105 171', 1.5)
          if (shirt === 10 || shirt === 16) {
            for (let x of [88, 151]) {
              open('pocket-' + x, x, 197)
              patch(shirt === 10 ? '#efad39' : '#d4adca', 'M-12 -10L12 -10L11 7Q0 14 -11 7Z', trim, 1.2)
              draw(cream, 'M-9 -6L9 -6', 1.7)
              close()
            }
          }
        }
        if (shirt === 11) {
          patch('#b5d294', 'M94 187Q120 191 146 187L156 205Q120 214 84 205Z', trim)
          draw(cream, 'M106 142L105 173M134 144L136 167', 2.5)
          dot(105, 173, 3, cream)
          dot(136, 167, 3, cream)
        }
        if (shirt === 12) {
          patch('#365f82', 'M71 132L82 118L120 145L155 116L170 132L120 173Z', trim)
          draw(cream, 'M78 131L120 166L163 131', 2.4)
          patch(coral, 'M119 163L105 190L120 186L134 194L124 163Z')
          bow(121, 165, 0.55, coral)
        }
        if (shirt === 13) {
          patch('#db4e50', 'M104 180Q105 167 120 170Q138 166 136 182Q128 201 120 201Q111 199 104 180Z', trim)
          draw(leaf, 'M106 173L114 168L110 163L120 167L127 162L126 169L135 174L124 174L120 179L117 173Z')
          for (let [x, y] of [
            [112, 181],
            [126, 182],
            [120, 190],
          ])
            dot(x, y, 1.6, cream)
        }
      }
      draw(trim, hem, 1.65, 0.44)
      close()
    }
    if (!back) imageLayer(p.suit, top)
    if (!back && acc > 1 && acc < 8) {
      open('accessory-' + acc, 120, 155 + sit * 6, step * 2 + 1.4 * s(t * 2.9), 1, 1, 120, 155)
      if (acc === 2) {
        draw('#824934', 'M84 124Q132 166 162 203', 8, 0.42)
        draw('#e6a66b', 'M84 124Q132 166 162 203', 4.5, 0.42)
        patch('#ba754c', 'M127 187Q147 178 169 181L173 212Q156 224 133 219Z')
        patch('#db985c', 'M126 186Q143 178 169 180L171 195Q151 207 128 201Z')
        dot(149, 199, 3.3, cream)
      } else if (acc === 3) bow(120, 154, 0.98, '#cf5859')
      else if (acc === 4) {
        dot(143, 170, 12, cocoa)
        star(143, 170, 1.02, gold)
      } else if (acc === 5) {
        draw(cocoa, 'M86 129L109 183M154 129L132 184', 3.4)
        patch('#434450', 'M96 178L105 178L110 172L127 172L132 178L144 178L144 207L96 207Z')
        draw('#c4af91', 'M96 184L144 184L144 189L96 189Z')
        dot(120, 192, 11, cream)
        dot(120, 192, 8, '#3d5964')
        dot(117, 189, 2, '#c9f3eb')
      } else if (acc === 6) daisy(145, 169, 5, 0.51)
      else patch('#f5c151', 'M78 126Q120 142 162 126L156 149L121 172L84 148Z')
      close()
    }
    if (scarf) {
      open('scarf', 120, 138, step * 3 + 2 * s(t * 2.5), 1, 1, 120, 138)
      let sc = shirt === 8 ? '#cb5549' : '#4c8099'
      patch(sc, 'M136 140Q148 149 154 184L177 178Q171 150 154 132Z')
      draw(sc, 'M156 182L158 190M164 181L166 188M172 179L175 185', 2.6)
      patch(sc, 'M62 122Q120 131 178 122L177 149Q127 169 63 149Z')
      draw(cream, 'M69 145Q116 160 171 145', 2)
      close()
    }
    const headPath =
      'M52 98Q52 80 66 60C91 21 155 23 177 63Q191 83 189 105Q186 134 159 139Q122 152 85 141C61 136 49 118 52 98Z'
    open(
      'head',
      120 + (curious ? 6 : 0) + shiver,
      128 + (eat ? s(phase * 6) * 2 : 0) + (sleep ? 15 : nap ? 4 - 4 * cos(phase) : 0),
      tilt + glance * 5 + step * 2.5 + s(2 * t) * 1.6,
      1 + age * 0.054,
      1 + age * 0.054 + (sleep ? 0.23 : sit * 0.075),
      120,
      128,
    )
    for (let side of [-1, 1]) {
      let x = 120 + side * 40,
        y = 54
      open(
        side < 0 ? 'ear-L' : 'ear-R',
        x,
        y,
        side * ((sur ? 13 : 0) + lift * 9 - 4 * step + earKick + 2.3 * s(3 * t + side)) - (side > 0 ? 3 : 0),
        side * (1 - age * 0.12),
        1 - age * 0.16,
      )
      let ear = 'M-19 -9C-22 -32 -3 -41 12 -32C26 -23 23 -5 12 4Q1 13 -19 -9Z'
      fill(ear)
      line(ear)
      chain([0, 0], [3, -27])
      close()
    }
    fill(headPath)
    line('M51 108Q51 83 66 61M97 37Q120 28 143 37M174 59Q190 81 189 107')
    line('M52 96L49 101M53 90L49 96M187 87L191 92M188 93L191 99M98 34L100 38M140 35L139 38', 1.1)
    if (shirt || paper || sleep) line('M84 136Q113 149 151 138', 1.4)
    if (!back) {
      open('features', 120 + faceX, 83 + sy * 4 + (wish ? 2 * s(phase * 2) : 0), sur ? -3 : 0, 1, 1, 120, 83)
      for (let side of [-1, 1]) {
        let x = 120 + side * (wish ? 19 : 18),
          y = 77
        let blush = shy ? 1.6 - 0.45 * cos(phase) : wish ? 0.86 : 1
        if ((!sleep && !nap && !paper) || shy || wish || heart) {
          open('blush-' + (side < 0 ? 'L' : 'R'), 120 + side * 31, 89, 0, blush, blush)
          draw(shy || paper ? '#dc826d' : '#c77d62', 'M-7 1C-8 -8 6 -9 7 -1C8 7 -6 9 -7 1Z', 0, 0.65)
          if (shy || wish) draw('#f7b59a', 'M-3 0L-2 -2M1 1L2 -1', 1.1, 0.22)
          close()
        }
        open(side < 0 ? 'eye-L' : 'eye-R', x, y, side * (sleep ? 12 : 3))
        let lid = blink || darkEye || shy || (playing && cos(phase) < -0.35)
        if (lid)
          draw(
            ink,
            playing || shy ? 'M-5 1Q0 -5 5 1' : sleep ? 'M-5 0Q0 -1 5 0' : 'M-5 0Q0 2 5 -1',
            sleep ? 4 : 2.5,
            0.32,
          )
        else if (wish) {
          open('glint-' + (side < 0 ? 'L' : 'R'), 0, 0, 0, 1 + 0.035 * s(phase * 2), 1 + 0.04 * s(phase * 2))
          draw(ink, 'M-12 -2C-12 -17 12 -17 12 -1C12 15 -12 15 -12 -2Z', 0, 0.65)
          draw(
            '#fff5e4',
            'M-9 -5C-9 -11 0 -12 -1 -5C-1 0 -9 0 -9 -5ZM2 3Q6 0 8 4Q5 10 2 8ZM4 -7Q8 -7 7 -4Q3 -2 4 -7Z',
            0,
            0.26,
          )
          close()
        } else draw(ink, 'M-4.6 0C-5 -7 4 -7 4.6 -1C5 6 -4 7 -4.6 0Z', 0, 0.43)
        if (m === 'mad' || sur || curious) {
          open('brow' + (side + 1), 0, sur ? -14 : -10, side * (m === 'mad' ? -24 : 15))
          draw(ink, 'M-4 0Q0 -1 5 0', 2.2, 0.35)
          close()
        }
        close()
      }
      open('nose', 120, 87 + (eat ? 1.8 * s(phase * 6) : 0), -3, paper ? 0.8 : 1, paper ? 0.8 : 1)
      draw(
        ink,
        sleep
          ? 'M-10 -3C-11 -9 12 -9 10 -3Q9 3 0 7Q-8 4 -10 -3Z'
          : 'M-9 2C-9 -4 -5 -9 1 -9C6 -9 10 -4 9 2C8 8 -8 9 -9 2Z',
        0,
        0.55,
      )
      close()
      open('mouth', 120, 98, 0, 1, 1 + 0.04 * s(phase))
      draw(ink, 'M0 -7L0 1', 2, 0.25)
      if (sleep || nap || sur || eat) {
        open(
          'jaw',
          0,
          1,
          0,
          sur ? 0.62 : 1,
          sur ? 1.8 : eat ? 0.7 + 0.36 * s(phase * 6) : 0.92 + 0.14 * s(phase),
        )
        let lips = 'M-13 6C-12 -3 11 -5 13 6Q13 10 6 10L-8 10Q-13 10 -13 6Z'
        if (sleep) {
          open('droplet', 8, 9, 0, 1, 0.68 - 0.31 * cos(phase))
          draw('#fffdf7', 'M-2 0Q-3 19 0 17Q3 18 2 0Z', 0, 0.19)
          close()
        }
        draw('#f39c9a', lips, 0, 0.4)
        draw(ink, lips, 3.1, 0.4)
        close()
      } else if (m === 'mad') draw(ink, 'M-10 4Q-1 -3 10 4', 2.5, 0.33)
      else {
        if (hello || playing || comfort || heart) {
          let tongue = 'M-9 -1Q-8 11 0 11Q7 11 9 -1Q0 2 -9 -1Z'
          draw('#efb59a', tongue, 0, 0.39)
          draw(ink, tongue, 1.9, 0.39)
        }
        draw(ink, wish ? 'M-9 -3Q-6 3 0 0Q6 3 9 -3' : 'M-17 -5Q-3 6 16 -5', 2.32, 0.44)
      }
      close()
      imageLayer(p.face, headPath)
      if (acc === 1 || acc === 8) {
        const frame = acc === 1 ? '#553831' : '#a33844'
        for (let side of [-1, 1]) {
          open('lens-' + (side < 0 ? 'L' : 'R'), 120 + side * 20, 77, 0, side, 1)
          draw(frame, 'M16 -2L28 -5', 2.3, 0.4)
          draw(
            frame,
            acc === 1
              ? 'M-16 0C-16 -22 16 -22 16 0C16 22 -16 22 -16 0Z'
              : 'M0 -9C-11 -23 -30 -5 0 16C31 -6 10 -23 0 -9Z',
            2.55,
            0.4,
          )
          close()
        }
        draw(frame, 'M115 75Q120 71 125 75', 2.1, 0.35)
      }
      close()
    }
    open('hat', 120, 37, step * 3 + s(t * 2.9) * 1.3)
    if (hat === 1) {
      draw(ocean, 'M-29 -18Q-19 -23 17 -24Q27 -22 26 6Q6 15 -25 11Z')
      draw(gold, 'M-27 3Q0 -3 26 -2L26 5Q5 4 -25 10Z')
      if (!back) {
        draw('#092d3d', 'M-25 10Q-11 4 26 5Q23 23 2 24Q-19 24 -25 10Z')
        draw('#0c303f', 'M-9 -10L-5 -6L-3 -14L2 -8L7 -15L8 -8L13 -10L10 -5L-7 -5Z')
      }
    } else if (hat === 2) {
      draw('#922734', 'M-16 2Q-13 -5 -6 -20Q2 -23 6 -14L17 3Q3 0 -16 5Z')
      draw('#992735', 'M-8 -16Q-13 -24 -7 -26Q0 -28 0 -20L-2 -17Z')
    } else if (hat === 3) {
      draw(red, 'M-29 7Q-52 -11 -47 10Q-56 24 -32 17Q-12 32 -12 14Q-4 -8 -29 7Z')
      draw('#e66c61', 'M-35 6Q-25 2 -25 13Q-28 19 -35 16Z')
    } else if (hat === 4 || hat === 7) {
      let col = hat === 7 ? snow : '#91262b'
      draw(col, 'M-61 32C-48 -27 48 -27 61 32', 4.2)
      for (let side of [-1, 1]) {
        open(side < 0 ? 'muff-L' : 'muff-R', 61 * side, 39, side * -9, side, 1)
        draw(col, 'M-9 -11C-5 -24 12 -18 14 -5C18 7 14 15 2 15Q-12 15 -9 -11Z')
        if (hat === 7) {
          draw(col, 'M-4 -11Q-10 -36 -1 -27L4 -16Q16 -32 18 -23L10 -9Z')
          draw(ink, 'M4 -4Q7 -7 7 -2Q5 1 4 -4Z')
          draw('#cb4660', 'M10 2Q19 -3 15 7Q9 10 10 2Z')
        }
        close()
      }
    } else if (hat === 5) {
      daisy(34, 4, 0, 0.81)
    } else if (hat === 6) {
      patch('#557d9d', 'M-46 9Q-41 -27 -3 -29Q34 -30 46 8Z')
      dot(-5, -28, 9, cream)
      patch('#719fbc', 'M-49 4Q-7 -3 48 3L49 16Q0 12 -48 18Z')
      for (let i = -4; i < 5; i++) {
        open('rib-' + (i + 5), 10 * i, 7)
        draw('#4c6b85', 'M-1 -2L0 6', 1.5)
        close()
      }
    } else if (hat === 8) {
      open('beret', -7, 0, -11)
      patch('#c8564c', 'M-35 3C-62 -17 -7 -29 18 -22Q56 -13 34 1Q8 10 -35 3Z')
      patch('#a84638', 'M-35 0Q0 6 34 -2L32 7Q1 13 -34 8Z')
      draw('#904234', 'M-1 -23L-5 -30', 4)
      star(24, -9, 0.62, gold)
      close()
    } else if (hat === 9) {
      patch('#82b076', 'M-42 0L-31 -22Q0 -31 31 -22L42 0Z', '#4c7550')
      for (let x of [-21, 21]) {
        dot(x, -22, 11, '#4c7550')
        dot(x, -22, 9, '#abd48d')
        dot(x, -22, 5, cream)
        dot(x, -22, 3, ink)
      }
      if (!back) draw(ink, 'M-7 -13Q0 -6 7 -13', 2)
      patch('#abcc82', 'M-41 -5Q0 -9 42 -5L56 12Q2 5 -56 12Z', '#4c7550')
    } else if (hat === 10) {
      patch('#f1c574', 'M-34 0Q-33 -24 -18 -25Q0 -28 21 -25Q32 -22 35 0Z', '#a37343')
      draw('#b4613c', 'M-34 -10Q0 -7 34 -10L36 -2L-35 0Z')
      patch('#f6d690', 'M-61 8Q-59 -4 0 -4Q65 -4 61 9Q60 19 0 17Q-62 20 -61 8Z', '#a37343')
      draw('#be9150', 'M-51 9Q0 17 51 9', 1.4)
      daisy(29, -6, -8, 0.49)
    } else if (hat === 11) {
      open('cherry', 4, -6)
      draw(leaf, 'M21 16Q28 4 41 -3L40 15', 2.4)
      patch('#72965d', 'M40 -3Q19 -18 16 -6Q27 1 40 -3Z', '#476b45')
      for (let x of [22, 41]) {
        dot(x, 17, 9, '#982f37')
        dot(x, 17, 7.7, '#df5456')
        dot(x - 2, 14, 2, cream)
      }
      close()
    } else if (hat === 12) {
      draw('#617f43', 'M0 0Q2 -9 -1 -15', 3)
      patch('#80ab5a', 'M-1 -12Q-23 -12 -22 -28Q-5 -29 -1 -12Z', '#547045')
      patch('#a6c976', 'M0 -11Q2 -31 24 -24Q19 -10 0 -11Z', '#547045')
    } else if (hat === 13) {
      patch('#819fc0', 'M-42 8Q-13 -47 38 -17L59 4Q37 -4 24 2L27 10Z', '#45597a')
      star(4, -10, 0.63, gold)
      patch(cream, 'M-43 1Q0 -5 32 2L34 12Q0 9 -43 14Z')
      open('puff', 54, 2, step * 15 + 9 * s(t * 2.3))
      dot(4, 7, 10, cream)
      close()
    } else if (hat === 14) {
      patch(
        '#fff7e0',
        'M-34 -2C-54 -7 -43 -32 -23 -24C-16 -43 10 -42 16 -27C38 -39 55 -12 34 -3L33 12L-33 12Z',
        '#aa805c',
      )
      draw('#cb9c6f', 'M-33 0Q0 -4 33 0M-15 -1L-20 -13M13 -1L18 -14', 1.7)
    } else if (hat === 15) {
      patch('#d7775c', 'M-49 16Q-6 -31 50 12Q0 -1 -49 16Z')
      draw(cream, 'M-41 10Q0 -3 39 8', 2)
      bow(-41, 14, 0.62, '#e39774')
    }
    close()
    close()
    // Hand targets determine the forearm orientation. Paws paint over the prop.
    let hands = [],
      carry = photo || snowball || heart || eat || m === 'interact'
    for (let side of [-1, 1]) {
      let right = side > 0,
        id = right ? 'R' : 'L'
      let x = 120 + side * 43,
        y = shirt ? 151 : 146,
        hx = 120 + side * (69 + 2 * s(t * 2)),
        hy = 187 + 3 * breath,
        turn = side * -16
      if (walking) {
        hx = 120 + side * (run ? 56 : 69) - side * step * (run ? 30 : 10)
        hy = 179 + step * side * 14 - (run ? 18 : 0)
        turn = side * step * 18
      }
      if (sit) {
        hx = 120 + side * 46
        hy = 201
      }
      if (jumping) {
        hx = 120 + side * (70 + lift * 14)
        hy = 176 - lift * 51
        turn = -side * 73
      }
      if ((playing && right) || (postal && right)) {
        hx = 192 + 6 * s(phase * 3)
        hy = 99 + 7 * s(phase * 3)
        turn = 180 + s(phase * 3) * 21
      }
      if (sur) {
        hx = 120 + side * 82
        hy = 121 - 7 * s(phase)
        turn = -side * 135
      }
      if (heart) {
        hx = 93 + side * 36
        hy = 169 + side * 7 + 3 * breath
        turn = -side * 82
      }
      if (photo) {
        hx = 110 + side * 39
        hy = 120 + side * 9 + cos(phase) * 10
        turn = -side * 93
      }
      if (snowball) {
        hx = 130 + side * 38
        hy = 192 - 8 * side + 4 * breath
        turn = -side * 80
      }
      if (eat) {
        hx = 120 + side * 19
        hy = 146 + 6 * s(phase * 3)
        turn = -side * 145
      }
      if (m === 'interact') {
        hx = 120 + side * 34
        hy = 166 + 8 * cos(phase)
        turn = -side * 100
      }
      if (shy) {
        hx = 120 + side * (42 + 6 * cos(phase)) - 5
        hy = 109 + side * 2 + 5 * cos(phase)
        turn = 180 - side * 14
      }
      if (flower) {
        hx = right ? 194 : 32
        hy = right ? 145 : 137
        turn = right ? -84 : 93
      }
      if (m === 'mad' && right) {
        hx = 194
        hy = 134
        turn = -125
      }
      if (hello) {
        hx = 120 + side * (79 + 6 * s(phase * 3 + side * 0.45))
        hy = 94 + side * 12 + 6 * s(phase * 3 + side * 0.7)
        turn = 180 + side * 27 + 20 * s(phase * 3)
      }
      if (wish) {
        hx = 120 + side * (11 + 1.3 * cos(phase * 2))
        hy = 126 + 4 * s(phase * 2)
        turn = 180 - side * 19
      }
      if (sleep || nap) {
        hx = 120 + side * 17
        hy = 192 + breath * 2
        turn = side * 69
      }
      if (back) {
        hx = 120 + side * 68
        hy = 177 + step * side * 10
      }
      hx = smooth(id + 'hx', hx, 34)
      hy = smooth(id + 'hy', hy, 34)
      turn = smooth(id + 'turn', turn, 28, true)
      let ex = mix(x, hx, 0.55) + side * (carry ? 15 : shy ? 18 : 4),
        ey = mix(y, hy, 0.55) + (carry ? 13 : shy ? 8 : 3)
      // Shape the contour in the shoulder-to-wrist plane, bending through the elbow.
      if (shy) {
        ex -= side * 7
        ey += 1
      }
      chain([x, y], [ex, ey], [hx, hy])
      let cloth = sleeve
      let len = Math.max(Math.hypot(hx - x, hy - y), 1)
      let bend = Math.max(-21, Math.min(21, ((ex - x) * (hy - y) - (ey - y) * (hx - x)) / len))
      open('arm-' + id, x, y, Math.atan2(y - hy, x - hx) / rad + 90, 1, len / 50)
      // Local coordinates keep the ink fixed during rotation.
      let b = Math.round(max(-len * 0.25, min(len * 0.25, bend)) * 2) * 0.5
      let path =
        'M-18 0Q' + (b * 1.7 - 21) + ' 26 -9 50Q0 55 9 50Q' + (b * 1.7 + 21) + ' 26 18 0Q0 -22 -18 0Z'
      const dressed = shirt && shirt !== 2
      if (dressed) {
        // The curved cuff and both side seams share end points with the underlying tapered arm.
        const end = shirt === 8 ? '#a74c4c' : trim
        draw(cloth, path, 0, 0.55)
        if ([4, 9, 13, 15].includes(shirt) || hy < 145) draw(end, 'M18 0Q0 -22 -18 0', 1.3, 0.45)
        draw(end, 'M-18 0Q' + (b * 1.7 - 21) + ' 26 -9 50M9 50Q' + (b * 1.7 + 21) + ' 26 18 0', 1.5, 0.48)
        const cuff = b * 0.71
        patch(
          [6, 8, 12, 14, 16].includes(shirt) ? end : cream,
          'M' + (cuff - 14) + ' 35Q' + cuff + ' 39 ' + (cuff + 14) + ' 35L9 49Q0 53 -9 49Z',
          end,
          1.12,
        )
      } else {
        draw(cloth, path, 0, 0.55)
        line('M-18 0Q' + (b * 1.7 - 21) + ' 26 -9 50M9 50Q' + (b * 1.7 + 21) + ' 26 18 0', 1.55)
      }
      close()
      hands.push([id, hx, hy, turn])
    }
    if (!back) {
      if (heart) {
        open('heart', 93, 169 + 3 * breath, -3, 1 + breath * 0.025, 1 + breath * 0.025)
        const heartPath = 'M0 -19C-18 -46 -52 -27 -37 4Q-31 23 -4 36C12 34 40 11 39 -8C40 -33 18 -42 0 -19Z'
        draw('#ed8265', heartPath)
        line(heartPath)
        close()
      }
      if (snowball) {
        open('snowball', 130, 193 + 4 * breath)
        draw(snow, 'M-39 6C-44 -12 -22 -42 -2 -39C26 -42 46 -13 38 10C36 34 17 39 -8 38C-31 39 -42 27 -39 6Z')
        close()
      }
      if (m === 'interact') {
        open('letter', 120, 166 + 8 * cos(phase), 3)
        draw('#f7e5b3', 'M-32 -20L32 -21L35 20L-34 21Z')
        draw('#b87c52', 'M-31 -18L0 4L31 -18', 2)
        draw(red, 'M-6 2Q-6 -6 2 -5C11 -5 9 6 1 7Q-5 9 -6 2Z')
        close()
      }
      if (photo) {
        open('camera', 110, 119 + cos(phase) * 10, 2)
        draw('#282631', 'M-35 -19L-18 -21L-13 -28L9 -28L15 -22L33 -21L37 18L-37 21Z')
        draw('#fdfbf5', 'M-36 11L36 10L36 19L-36 22Z')
        draw('#17161c', 'M-16 -7C-15 -31 17 -26 16 -5C14 17 -16 12 -16 -7Z')
        draw('#636670', 'M-13 -8Q-11 -21 0 -21', 2)
        close()
      }
      if (eat) {
        open('leaf', 123, 133 + 5 * s(phase * 3), 20 + s(phase * 4) * 6)
        draw('#4d804a', 'M-18 -16Q14 -22 22 20Q-15 16 -18 -16Z')
        draw('#adc466', 'M-14 -13L21 21', 2)
        close()
      }
      if (flower) {
        open('bouquet', 193, 146, 11 + s(phase) * 4)
        draw('#355642', 'M-6 30L15 -44M6 28L-1 -64M0 26L19 -51', 3.5)
        draw('#38593e', 'M6 -8Q24 -21 36 -11Q26 -4 6 -6ZM8 -18Q-6 -30 -18 -19Q-6 -10 8 -18Z')
        daisy(16, -50, 10, 0.85, '#ffedad')
        daisy(-1, -65, -7, 0.97, snow, ink)
        daisy(6, -38, -14, 1.12)
        close()
      }
    }
    function daisy(x, y, a, k, col = snow, middle = gold) {
      open('blossom' + Math.round(x) + '-' + Math.round(y), x, y, a, k, k)
      draw(
        col,
        'M-8 -7C-12 -17 4 -17 6 -10Q18 -14 18 -6C28 -5 25 6 14 6Q15 16 3 12Q-8 19 -11 10C-25 15 -24 1 -16 0Q-27 -9 -8 -7Z',
      )
      draw(middle, 'M-6 0Q-1 -8 5 -3C13 2 -1 5 -6 4Q-10 3 -6 0Z')
      close()
    }
    for (let [id, x, y, a] of hands) {
      open('paw-' + id, x, y, a)
      draw(
        ink,
        'M-9 1Q-11 -6 -4 -4Q7 -6 9 -1L12 4Q12 8 7 5L6 4Q10 11 6 11L3 8Q3 15 -1 12L-3 8Q-7 15 -7 9L-7 5Q-12 10 -11 5Z',
        0,
        0.48,
      )
      close()
    }
    close()
    close()
    if (depth) throw Error('unbalanced joint')
    if (opts.bones) {
      c.strokeStyle = '#e65532'
      c.lineWidth = 1.32
      for (let line of lines) {
        c.beginPath()
        for (let [x, y] of line) c.lineTo(x, y)
        c.stroke()
      }
      for (let [x, y] of joints) {
        c.beginPath()
        c.arc(x, y, 2.7, 0, tau)
        c.fillStyle = '#fff3ba'
        c.fill()
        c.stroke()
      }
    }
    if (record)
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-pad} 240 ${275 + pad}" width="240" height="${275 + pad}" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`
  }
  return { paint, styles, actions, duration }
})()
