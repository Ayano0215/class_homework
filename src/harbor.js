// The familiar landmarks occupy separate ranges in map coordinates.
const sites = [
  [8.7, 49, '森林入口', 'about'],
  [20.4, 42, '自然觀察所', 'discovery'],
  [36.3, 43, '我的小屋', 'home'],
  [52.3, 40, '遊樂森林', 'play'],

  [79.1, 41, '心事郵局', 'post'],
  [94, 48, '星光海岸', 'sea'],
]
let px = 576,
  py = 815,
  camera = 0
function emblem(n, title, fn, cls = '') {
  return `<button class="medal ${cls}" title="${title}" aria-label="${title}" ${bind(fn)}>${typeof n == 'number' ? art(n) : n}</button>`
}
function island() {
  let k,
    max,
    target = camera,
    tx = px,
    ty = py,
    origin,
    ox,
    moved = false,
    phase = -1,
    marker,
    phaseNames = ['', '晨霧', '日光', '暮色', '夜晚']
  const timeIcon =
    '<svg width="28" height="28" viewBox="0 0 36 36"><path fill="#f7bd45" stroke="#a56d32" stroke-width="2" d="M18 2L22 7L29 6L29 13L35 18L29 22L29 29L22 29L18 34L13 29L6 30L7 22L1 18L7 13L6 6L13 7Z"/><circle cx="18" cy="18" r="8" fill="#ffdc74" stroke="#bd753c"/></svg>'
  const map = `<button id="mini" aria-label="打開地圖" ${bind(menu)}><svg viewBox="0 0 140 140"><path d="M-3 0H145V145H-3Z" fill="#698955"/><path fill="#bac97c" d="M0 48Q70 27 112 57Q121 75 114 88L98 140H0Z"/><path fill="#76bdb4" d="M116 0H140V138L126 136L107 101Q137 81 111 60Z"/><path d="M-7 81C22 71 45 97 65 85S100 70 141 96M30 84L29 52M78 81L70 47M105 80L105 59" stroke="#fff3bc" stroke-width="9" fill="none"/><path id="here" fill="#eb6d4d" stroke="#fff5cc" stroke-width="2" d="M0 0C-22-24 20-25 0 0Z"/></svg></button>`
  app.innerHTML = `<div id="land"><div class="landscape"></div><div class="shadeDay"></div>
 ${sites
   .map(([x, y, v, to]) =>
     at(
       x,
       y,
       `<button class="hot" aria-label="前往${v}" ${bind((e) => {
         if (!moved || !e.detail) go(to)
       })}></button>${btn(
         v,
         (e) => {
           if (!moved || !e.detail) go(to)
         },
         'sign',
       )}`,
     ),
   )
   .join('')}
 <div id="walker">${pet()}<b>${esc(S.pet)}</b></div><div class="canopy"></div>
 ${[
   [87, 61, 5, '海玻璃'],
   [13.7, 55, 15, '斑蝶'],
   [46.5, 76, 4, '橡實'],
 ]
   .map(([x, y, i, v]) =>
     at(
       x,
       y,
       btn(art(i), () => find(v), 'secret', 'aria-label="尋找' + v + '"'),
     ),
   )
   .join('')}</div>
 <div class="locator">${map}<button id="place" ${bind(menu)}>島嶼地圖</button></div>
 <div class="tools maptools">${emblem(timeIcon, '變換時間', cycle)}${emblem(3, '拍照', photo)}${emblem(1, '旅行手帳', () => go('journal'))}${emblem(6, '背包', inventory)}${emblem(0, '目錄', menu)}</div>
 <div id="social" aria-label="本島互動"></div><section id="sheetLive" hidden></section>
 <div class="directions">${btn('‹', () => (target -= 820), '', 'aria-label="向左"')}${btn('›', () => (target += 820), '', 'aria-label="向右"')}${btn('設定', settings)}</div>`
  let land = $('#land'),
    walker = $('#walker')
  startPlaza(land,walker,(x)=>{target=x-innerWidth/k/2},x=>{
    if(Math.abs(px-x)>100){px=tx=x;py=ty=clamp(py,...boundaries(x));target=x-innerWidth/k/2}
  })
  const waypoint = document.createElement('i')
  waypoint.className = 'waypoint'
  land.append(waypoint)
  function find(n) {
    if (!S.finds.includes(n)) {
      S.finds.push(n)
      S.coins++
      eventLog('發現 ' + n)
    }
    msg('手帳收藏 · ' + n)
    act('happy')
  }
  function size() {
    k = Math.max(innerHeight / 1080, innerWidth / 3840)
    max = Math.max(0, 3840 - innerWidth / k)
    camera = clamp(camera, 0, max)
    land.style.transformOrigin = '0 0'
  }
  function cycle(e) {
    phase = (phase + 1) % 5
    let hr = new Date().getHours(),
      i = phase || (hr < 5 || hr >= 19 ? 4 : hr < 10 ? 1 : hr < 16 ? 2 : 3)
    land.dataset.light = i
    if (e) msg((phase ? '' : '此刻 · ') + phaseNames[i])
  }
  size()
  if (px < camera + 50 || px > camera + innerWidth / k - 50) {
    target = camera = clamp(px - (innerWidth / k) * 0.46, 0, max)
  }
  cycle()
  listen(window, 'resize', ()=>{size();target=px-innerWidth/k/2})
  if(innerWidth<720)target=camera=clamp(px-innerWidth/k/2,0,max)
  listen(
    land,
    'wheel',
    (e) => {
      target += ((e.deltaY + e.deltaX) * (e.deltaMode ? 34 : 1.7)) / k
    },
    { passive: true },
  )
  land.onpointerdown = (e) => {
    ox = e.clientX
    origin = target
    moved = false
  }
  land.onpointermove = (e) => {
    if (e.buttons && Math.abs(ox - e.clientX) > 6) {
      moved = true
      target = origin + (ox - e.clientX) / k
    }
  }
  function boundaries(x) {
    let p = x / 38.4
    let back =
      p < 6
        ? 780
        : p < 11
          ? 580
          : p < 16
            ? 720
            : p < 24
              ? 690
              : p < 31
                ? 702
                : p < 40
                  ? 719
                  : p < 49
                    ? 636
                    : p < 55
                      ? 610
                      : p < 70
                        ? 709
                        : p < 84
                          ? 680
                          : p < 88
                            ? 746
                            : 831
    let front =
      p < 6
        ? 830
        : p < 10
          ? 888
          : p < 31
            ? 933
            : p < 41
              ? 909
              : p < 58
                ? 871
                : p < 78
                  ? 997
                  : p < 90
                    ? 959
                    : 925
    return [back, front]
  }
  function move(x, y) {
    tx = clamp(x, 152, 3695)
    ty = clamp(y, ...boundaries(tx))
    marker = [tx, ty]
    waypoint.style.left = tx + 'px'
    waypoint.style.top = ty + 'px'
    waypoint.hidden = false
    lastMove = performance.now() / 1000
    burst(tx * k - camera * k, ty * k, 5)
  }
  land.onclick = (e) => {
    if (moved || e.target.closest('button')) return
    move(e.clientX / k + camera, e.clientY / k)
  }
  onKey = (e) => {
    if (e.key == 'ArrowRight' || e.key == 'ArrowLeft') target += e.key == 'ArrowRight' ? 350 : -350
    if (e.code == 'Space') {
      e.preventDefault()
      act('jump', 780)
    }
    if ('wasd'.includes(e.key.toLowerCase())) {
      let key = e.key.toLowerCase()
      move(tx + (key == 'a' ? -145 : key == 'd' ? 145 : 0), ty + (key == 's' ? 98 : key == 'w' ? -98 : 0))
      target = tx - innerWidth / k / 2
    }
  }
  tick = (t, dt) => {
    target = clamp(target, 0, max)
    camera += (target - camera) * (reduce ? 1 : 1 - Math.exp(-dt * motion.pan))
    land.style.transform = `scale(${k}) translateX(${-camera}px)`
    $('.canopy').style.transform = reduce ? '' : `translateX(${(max / 2 - camera) * 0.018 + look[0] * 6}px)`
    let dist = Math.hypot(tx - px, ty - py),
      v = Math.min(1, (dt * motion.speed * (dist > 560 ? 1.7 : 1)) / (dist || 1))
    walker.firstChild.facing = dist > 3 ? Math.atan2(tx - px, ty - py) : -0.23
    if (dist < 6) waypoint.hidden = true
    px += (tx - px) * v
    const [lo, hi] = boundaries(px)
    const aim = clamp(ty, lo, hi)
    py += (aim - py) * Math.max(v, 1 - Math.exp(-dt * 6))
    walker.style.cssText = `left:${px}px;top:${py}px;scale:${0.86 + (py - 680) * 0.00085}`
    walker.firstChild.dataset.mode =
      t - startAct < duration / 1000 && action == 'jump'
        ? ''
        : dist > 3
          ? dist > 560
            ? 'run'
            : 'walk'
          : land.dataset.light == '4' && t - lastMove > 10
            ? 'sleep'
            : ''
    $('#here').setAttribute('transform', `translate(${14 + px * 0.029} ${81 + (py - 800) / 23})`)
    let closest = sites.reduce((a, b) => (Math.abs(b[0] * 38.4 - px) < Math.abs(a[0] * 38.4 - px) ? b : a))
    if ($('#place').textContent !== closest[2]) $('#place').textContent = closest[2]
  }
  if (S.places.length === 1) msg('滾輪或拖曳探索　·　點路面移動，點建築進入')
}
function inventory() {
  let slots = [
    [13, '島幣 × ' + S.coins],
    ...S.finds.map((n) => [{ 斑蝶: 15, 海玻璃: 5, 橡實: 4 }[n], n]),
    ...S.owned.map((n) => [n - 1, '小屋擺件']),
  ]
  modal(
    '旅行背包',
    `<p>${esc(S.name)}　·　${esc(S.pet)}</p><div class="bag">${Array.from({ length: 12 }, (_, j) => (slots[j] ? btn(art(slots[j][0]), () => msg(slots[j][1]), '', 'aria-label="' + esc(slots[j][1]) + '"') : '<i></i>')).join('')}</div><p>島幣 ${S.coins}</p>${row(
      btn('島上任務', missions),
      btn('去布置', () => go('home')),
      btn('遊戲成就', () => go('journal', 3)),
    )}`,
    'pack',
  )
}
function missions() {
  const list = [
    ['留下第一張照片', S.pics.length],
    ['認識四個地點', S.places.length >= 4],
    ['找到三樣島上收藏', S.finds.length >= 3],
    ['完成一次遊戲', Object.keys(S.games).length],
    ['完成三章觀察', (S.observed?.length || 0) >= 3],
    ['準備四道不同餐點', Object.keys(S.meals || {}).length >= 4],
    ['送達三條郵路', Object.keys(S.trips || {}).length >= 3],
    ['任一首命中八成', Object.values(S.tunes || {}).some((v) => v.rate >= 80)],
  ]
  S.claimed ??= []
  modal(
    '島上任務',
    list
      .map(
        ([label, done], i) =>
          '<p>' +
          label +
          '　' +
          (S.claimed.includes(i)
            ? '已領取'
            : done
              ? btn('領取兩枚島幣', () => {
                  if (!S.claimed.includes(i)) {
                    S.claimed.push(i)
                    S.coins += 2
                    eventLog('完成任務 · ' + label)
                    missions()
                  }
                })
              : '探索中') +
          '</p>',
      )
      .join('') + btn('回背包', inventory),
  )
}
