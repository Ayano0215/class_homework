function scoreNotes(song, d) {
  const notes = [],
    busy = [0, 0, 0, 0]
  let last = -1,
    n = 0
  for (let [t, f] of charts[song]) {
    if (t - last < [0.57, 0.31, 0.145][d] || t < 0.75 || t > 23.5) continue
    let k = (n * 3 + Math.floor(f / 20)) % 4
    for (let i = 0; i < 4 && busy[k] > t; i++) k = (k + 1) % 4
    if (busy[k] > t) continue
    let len = d && n % 8 === 5 && t < 22.6 ? 0.68 : 0
    notes.push({ k, t, len })
    busy[k] = t + len + 0.24
    if (d === 2 && n % 9 === 4 && busy[(k + 2) % 4] < t) {
      let other = (k + 2) % 4
      notes.push({ k: other, t, len: 0 })
      busy[other] = t + 0.22
    }
    last = t
    n++
  }
  return notes
}
function rhythmGame(g) {
  const { c, cv, hud, controls, song, d, finish } = g
  const audio = new Audio(A[song]),
    notes = scoreNotes(song, d),
    keys = 'dfjk',
    down = new Set(),
    fingers = new Map(),
    flash = [-1, -1, -1, -1],
    sea = picture('sea')
  let perfect = 0,
    good = 0,
    miss = 0,
    combo = 0,
    best = 0,
    judge = '準備',
    clock = 0,
    score = 0,
    ended = false,
    unavailable = false
  controls.innerHTML = '<span>點按音軌或 D F J K' + (d ? '　·　長條按住到尾端' : '') + '</span>'
  function playMusic() {
    audio
      .play()
      .then(() => (unavailable = false))
      .catch(() => {
        unavailable = true
      })
  }
  playMusic()
  function mark(n, val) {
    if (n.done) return
    n.done = true
    if (!val) {
      miss++
      combo = 0
      judge = 'Miss'
      return
    }
    if (val === 2) {
      perfect++
      judge = 'Perfect'
    } else {
      good++
      judge = 'Good'
    }
    best = Math.max(best, ++combo)
    score += (val === 2 ? 100 : 65) + Math.min(30, combo)
  }
  function hit(k) {
    if (g.paused() || k < 0 || k > 3) return
    if (unavailable) {
      playMusic()
      return
    }
    if (down.has(k)) return
    down.add(k)
    clock = audio.currentTime
    flash[k] = clock
    const n = notes.find((v) => v.k === k && !v.done && !v.holding && Math.abs(v.t - clock) < 0.16)
    if (!n) {
      judge = '再近一點'
      combo = 0
      return
    }
    n.grade = Math.abs(n.t - clock) < 0.072 ? 2 : 1
    if (n.len) {
      n.holding = true
      judge = '按住'
    } else mark(n, n.grade)
  }
  function release(k) {
    down.delete(k)
    for (let n of notes)
      if (n.k === k && n.holding && !n.done) mark(n, audio.currentTime >= n.t + n.len - 0.11 ? n.grade : 0)
  }
  onKey = (e) => {
    if (!e.repeat) hit(keys.indexOf(e.key.toLowerCase()))
  }
  listen(window, 'keyup', (e) => release(keys.indexOf(e.key.toLowerCase())))
  cv.onpointerdown = (e) => {
    e.preventDefault()
    cv.setPointerCapture(e.pointerId)
    let k = Math.floor(g.x(e) / 240)
    fingers.set(e.pointerId, k)
    hit(k)
  }
  cv.onpointercancel = cv.onpointerup = (e) => {
    release(fingers.get(e.pointerId))
    fingers.delete(e.pointerId)
  }
  g.sleep = () => {
    audio.pause()
    down.clear()
    fingers.clear()
  }
  g.resume = () => {
    if (!ended) playMusic()
  }
  clean.push(() => {
    ended = true
    audio.onended = null
    audio.pause()
  })
  audio.onended = () => {
    if (ended) return
    ended = true
    notes.forEach((n) => {
      if (!n.done) mark(n, n.holding ? n.grade : 0)
    })
    let rate = Math.round((100 * (perfect + good)) / notes.length),
      key = song + '-' + d
    S.tunes ??= {}
    if (score >= (S.tunes[key]?.score || 0)) S.tunes[key] = { rate, score, best, perfect, good, miss }
    if (rate < 55) save()
    finish(
      score,
      rate >= 55,
      tracks[song] +
        ' · ' +
        diffNames[d] +
        '　命中 ' +
        rate +
        '%　最佳連擊 ' +
        best +
        '　Perfect ' +
        perfect +
        ' / Good ' +
        good +
        ' / Miss ' +
        miss,
    )
  }
  g.frame = (t) => {
    clock = audio.currentTime
    c.fillStyle = '#163f54'
    c.fillRect(0, 0, 960, 840)
    if (sea.naturalWidth) c.drawImage(sea, 0, 0, 960, 490)
    c.fillStyle = '#153a52a6'
    c.fillRect(0, 0, 960, 840)
    canvasPet(c, S, combo > 4 ? 'happy' : 'hello', t, 480, 240, 160)
    c.textAlign = 'center'
    function x(k, y) {
      return 480 + (k - 2) * (105 + 135 * clamp((y - 208) / 502, 0, 1))
    }
    function band(k, y, z, col, pad = 4) {
      c.beginPath()
      c.moveTo(x(k, y) + pad, y)
      c.lineTo(x(k + 1, y) - pad, y)
      c.lineTo(x(k + 1, z) - pad, z)
      c.lineTo(x(k, z) + pad, z)
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
    for (let k = 0; k < 4; k++) {
      band(
        k,
        208,
        710,
        down.has(k) || clock - flash[k] < 0.12 ? '#498485de' : k % 2 ? '#13506acc' : '#102f49da',
      )
      band(k, 710, 838, down.has(k) ? '#ffbc79' : '#fce9ce')
      c.fillStyle = '#674034'
      c.font = 'bold 53px Georgia'
      c.fillText('DFJK'[k], 120 + 240 * k, 790)
    }
    c.fillStyle = '#ffcf79'
    c.fillRect(0, 701, 960, 10)
    c.save()
    c.beginPath()
    c.rect(0, 207, 960, 537)
    c.clip()
    for (let n of notes) {
      if (n.done) continue
      let delta = n.t - clock
      if (n.holding) {
        if (clock >= n.t + n.len - 0.04) mark(n, n.grade)
      } else if (delta < -0.16) {
        mark(n, 0)
        continue
      }
      let velocity = [335, 430, 535][d],
        y = n.holding ? 705 : 705 - delta * velocity
      if (y < 182) continue
      if (n.len) band(n.k, Math.max(208, 705 - (delta + n.len) * velocity), y, '#8ff2c3b8', 24)
      band(n.k, y - 15, y + 15, n.len ? '#91efbd' : ['#f99e91', '#ffcf83', '#ffcf83', '#f99e91'][n.k], 12)
      band(n.k, y - 14, y - 9, '#fffeeb', 15)
    }
    c.restore()
    c.font = 'bold 43px Georgia'
    c.fillStyle = '#ffe7b3'
    c.fillText(judge, 196, 116)
    c.fillText(combo + ' combo', 755, 116)
    c.fillStyle = '#ffdd97'
    c.fillRect(0, 0, (960 * clock) / 24, 8)
    hud.textContent = unavailable
      ? '點一下音軌啟動音樂'
      : tracks[song] + '　' + score + ' 分　' + Math.ceil(Math.max(0, 24 - clock)) + ' 秒'
  }
}
