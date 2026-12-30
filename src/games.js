const titles = [
    '森林捉迷藏',
    '落葉大作戰',
    '山丘賽車',
    '島嶼節拍',
    '午後野餐',
    '合作搬運',
    '你畫我猜',
    '障礙賽跑',
    '墨水對戰',
    '心情音樂站',
  ],
  tracks = ['海風', '郵局散拍', '小輪子', '月光碼頭', '花開'],
  gameIcons = [15, 6, 12, 1, 9, 13, 8, 4, 7, 5]
const guide = [
  '每場只有 5 秒，快找出小圓耳朵。',
  '接住落葉和金葉，躲過引線冒火的炸彈。',
  '駕駛郵車翻越山丘，替小島送信。',
  '五段旋律，跟著夥伴打拍子。',
  '切菜、攪拌、控火，裝滿你的野餐籃。',
  '合力護送木箱，擊退菇菇和破壞路障。',
  '一人畫圖，一人猜出秘密題目。',
  '躍過木欄，看看誰先到終點。',
  '挑一枝筆，在立體碼頭展開墨水戰。',
  '貼上 YouTube 連結，和朋友共看影片。',
]
let forestTab = 0
function play(tab = forestTab) {
  if (!Number.isInteger(tab)) tab = forestTab
  app.innerHTML =
    scene('forest') +
    bar() +
    `<div class="grove"><div class="greeter"><span>QUOKKA ISLAND</span><h1>遊樂森林</h1>
 <button id="greet" aria-label="和夥伴打招呼" ${bind(() => {
   act(pick(['hello', 'happy', 'wish', 'flowers']), 2200)
   fx(580)
 })}>${pet()}</button>
 </div><section class="trail"><div id="trailTabs"></div><div id="gameList"></div></section></div>`
  function show(n) {
    forestTab = n
    $('#trailTabs').innerHTML = ['和夥伴玩', '和朋友玩']
      .map((name, k) => `<button aria-pressed="${n === k}" ${bind(() => show(k))}>${name}</button>`)
      .join('')
    $('#gameList').innerHTML = Array.from({ length: 5 }, (_, k) => {
      let i = n * 5 + k
      let record =
        i === 4
          ? Object.keys(S.meals || {}).length + '/16'
          : i === 2
            ? Object.keys(S.trips || {}).length + '/10'
            : Number.isFinite(S.games[titles[i]])
              ? '最佳 ' + S.games[titles[i]]
              : ''
      return `<button class="trailItem" ${bind(() => go(n ? 'network' : 'solo', i))}>${art(gameIcons[i])}<span><b>${titles[i]}</b><small>${guide[i]}</small></span><em>${record}　›</em></button>`
    }).join('')
    if(n===1&&online){
      $('#gameList').insertAdjacentHTML('afterbegin','<form id="quickRoom"><input aria-label="輸入房號" maxlength="12" autocomplete="off" placeholder="輸入朋友的房號"><button>加入房間</button></form><small class="roomHint">想開房？選下方遊戲，再按「建立房間」。</small>')
      $('#quickRoom').onsubmit=e=>{
        e.preventDefault()
        let code=$('#quickRoom input').value.trim().toUpperCase()
        if(!/^[A-Z0-9]{5,12}$/.test(code))return msg('請輸入 5–12 位英數房號')
        go('network',5,'',code)
      }
    }
    $('#gameList').scrollTop = 0
  }
  show(tab)
}
const HIDE_SECONDS = 5
const diffNames = ['悠閒', '挑戰', '高手']
const cards = new Map()
function picture(key) {
  if (!cards.has(key)) {
    let img = new Image()
    img.src = A[key]
    cards.set(key, img)
  }
  return cards.get(key)
}
function canvasPet(c, d, m, t, x, y, w, options = {}) {
  const cel = (canvasPet.cell ??= document.createElement('canvas'))
  if (cel.width !== 240) {
    cel.width = 240
    cel.height = 320
  }
  Q2.paint(cel, d, m, t, { shadow: false, ...options })
  c.drawImage(cel, x - w / 2, y - w * 1.26, w, (w * 4) / 3)
}
function solo(i, d = 0, song = 0) {
  let intro = [
    '每個場景都有自己的倒數。點藏身處找出夥伴，猜錯扣兩秒。',
    '拖動籃子或按住左右鍵。連接五片加分，金葉抵三分。碰到炸彈就結束。',
    '按住油門出發。跳過路障、橘鳥和斷崖，藍鳥經過時留在地面。遇限速牌先放油門。',
    '點音軌或按 D F J K。長音要按到尾端，雙音需同時按。命中率達 55% 就過關。',
    '選一道料理，跟著圖示備料，替自己準備野餐。島上的野生動物請勿餵食。',
  ][i]
  app.innerHTML =
    scene(['forest', 'forest', 'tree', 'sea', 'food'][i]) +
    bar('play') +
    `<div class="page">${panel(titles[i], `<div class="invitation"><div id="demo"></div><p>${intro}</p><div id="choices"></div><p id="goal"></p>${btn(i === 4 ? '開始料理' : '準備好了', run, 'dark', 'id="startRound"')}</div>`, i === 4 ? 'wide' : '', () => go('play'))}</div>`
  let choice = $('#choices'),
    example = $('#demo')
  if (i === 2) {
    raceMenu(choice, example, song)
    $('#startRound').onclick = null
  } else if (i === 4) picnicMenu(choice, example, song)
  else {
    example.innerHTML = pet(['curious', 'wish', '', 'hello'][i])
    choice.innerHTML =
      (i === 3 ? `<label>選曲　<select id="option">${opts(tracks, song)}</select></label><br>` : '') +
      `<label>難度　<select id="diff">${opts(diffNames, d)}</select></label>`
    function details() {
      d = +$('#diff').value
      song = +$('#option')?.value || 0
      $('#goal').textContent =
        i === 0
          ? `找 ${d + 3} 次，每場 ${HIDE_SECONDS} 秒`
          : i === 1
            ? `25 秒內收集 ${[8, 14, 20][d]} 分`
            : `${scoreNotes(song, d).length} 個音符 ・ 最佳 ${S.tunes?.[song + '-' + d]?.rate || 0}%`
    }
    choice.onchange = details
    details()
  }
  function run() {
    song = +$('#option')?.value || 0
    app.innerHTML =
      scene(['forest', 'forest', 'tree', 'sea', 'food'][i]) +
      `<div class="round r${i}"><header>${btn('‹ 森林', () => go('play'))}<b id="hud"></b>${btn('暫停', pause, '', 'id="rest"')}</header><div id="field"></div><div id="controls"></div></div>`
    const field = $('#field'),
      hud = $('#hud'),
      controls = $('#controls')
    let ended = false,
      paused = false,
      clock = 0
    const game = {
      d,
      song,
      field,
      hud,
      controls,
      finish,
      paused: () => paused || ended || locked || !!layer.children.length,
      frame: () => {},
      sleep: () => {},
      resume: () => {},
      elapsed: () => clock,
    }
    function pause() {
      if (ended || paused || layer.children.length || locked) return
      paused = true
      game.sleep()
      function resume() {
        if (!paused) return
        paused = false
        closePanel()
        lastStamp = 0
        game.resume()
      }
      modal(
        '休息一下',
        row(
          btn('繼續', resume, 'dark'),
          btn('重新開始', () => go('solo', i, d, song)),
          btn('回森林', () => go('play')),
        ),
        '',
        resume,
      )
    }
    listen(document, 'visibilitychange', () => {
      if (document.hidden) pause()
    })
    function finish(score, win = true, info = '', proof = '') {
      if (ended) return
      ended = true
      game.sleep()
      tick = () => {}
      onKey = null
      const medal = score > (S.games[titles[i]] || 0)
      if (win) reward(titles[i], score)
      modal(
        win ? '完成挑戰' : '再試一次',
        proof +
          `<h3>${titles[i]} · ${score} 分</h3><p>${esc(info)}</p>` +
          (win ? `<p>${medal ? '個人新紀錄　' : ''}島幣 +2</p>` : '') +
          row(
            ...(i === 2 && win && song < 9 ? [btn('下一關', () => go('solo', i, 0, song + 1), 'dark')] : []),
            btn(i === 4 ? '選擇餐點' : '再來一局', () => go('solo', i, d, song)),
            btn('回森林', () => go('play')),
            ...(win ? [btn('遊戲成就', () => go('journal', 3))] : []),
          ),
        '',
        () => go('play'),
      )
    }
    if (i === 0) hideGame(game)
    else if (i === 4) cookGame(game)
    else {
      const cv = document.createElement('canvas')
      cv.width = i === 2 ? 1620 : 960
      cv.height = i === 2 ? 900 : i === 3 ? 840 : 570
      field.append(cv)
      Object.assign(game, {
        cv,
        c: cv.getContext('2d'),
        x: (e) =>
          clamp(
            ((e.clientX - cv.getBoundingClientRect().left) / cv.getBoundingClientRect().width) * 960,
            0,
            959,
          ),
      })
      ;[null, leafGame, hillGame, rhythmGame][i](game)
    }
    let lastStamp = 0
    tick = (stamp, dt) => {
      if (i === 0 && lastStamp && stamp > lastStamp) dt = stamp - lastStamp
      lastStamp = stamp
      if (!game.paused()) {
        clock += dt
        game.frame(clock, dt)
      }
    }
    listen(window, 'keydown', (e) => {
      if (
        (e.code === 'KeyP' || e.code === 'Escape') &&
        !layer.children.length &&
        !e.repeat &&
        !e.defaultPrevented
      )
        pause()
    })
  }
}
function hideGame(g) {
  const { field, hud, d, finish } = g
  let left = 0,
    round = 0,
    goal = d + 3,
    hold = 0,
    score = 0,
    last = -1,
    wrong = 0
  const locations = [
    ['forest', '樹樁草地'],
    ['tree', '海風山坡'],
    ['food', '野餐海灣'],
    ['post', '港口木屋'],
    ['home', '窗邊小屋'],
  ]
  function hide() {
    let n = 4 + 2 * d,
      hit = Math.floor(Math.random() * n)
    if (last === hit) hit = (hit + 1) % n
    last = hit
    left = HIDE_SECONDS
    hold = 0
    hud.classList.remove('urgent')
    let [bg, place] = locations[round]
    field.style.backgroundImage = 'url(' + A[bg] + ')'
    field.dataset.place = place
    field.innerHTML = Array.from({ length: n }, (_, j) => {
      let x = [15, 62, 39, 84, 13, 86, 38, 61][j],
        y = [34, 78, 54, 30, 79, 70, 21, 42][j]
      return `<button class="thicket" aria-label="尋找藏身處 ${j + 1}" style="left:${x}%;top:${y}%;z-index:${y};width:${15 + y * 0.08}%;--phase:-${j * 0.83}s" ${bind(
        (e, b) => {
          if (hold || left <= 0 || g.paused() || b.disabled) return
          if (j !== hit) {
            wrong++
            left = Math.max(0, left - 2)
            b.disabled = true
            fx(142)
            return
          }
          hold = 0.86
          round++
          score += 10 + Math.ceil(left)
          b.classList.add('found')
          b.querySelector('.pet').dataset.mode = 'hello'
          fx(725)
        },
      )}>${j === hit ? `<div class="behind" style="bottom:${[24, 6, -6][d]}%">${pet('curious')}</div>` : ''}${foliage(0.72 + j * 1.71)}</button>`
    }).join('')
  }
  hide()
  g.controls.textContent = '找找' + S.pet + '的圓耳朵　·　選錯扣 2 秒'
  g.frame = (t, dt) => {
    if (hold > 0) {
      hud.classList.remove('urgent')
      hold -= dt
      hud.textContent = '找到' + S.pet + '了！　' + round + ' / ' + goal
      if (hold <= 0) {
        if (round === goal) finish(score, true, '走過 ' + goal + ' 個角落，猜錯 ' + wrong + ' 次')
        else hide()
      }
      return
    }
    left -= dt
    hud.classList.toggle('urgent', left <= 2)
    hud.textContent =
      field.dataset.place + '　' + (round + 1) + ' / ' + goal + '　' + Math.ceil(Math.max(0, left)) + ' 秒'
    if (left <= 0) finish(score, false, '在' + field.dataset.place + '錯過了牠。下次注意葉子後面的耳朵。')
  }
}
function pressKey(b, down, up) {
  b.onpointerdown = (e) => {
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    down()
  }
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = up
}
function leafGame(g) {
  const { cv, c, d, finish, controls, hud } = g
  const tall = innerWidth < innerHeight
  if (tall) {
    cv.height = 1000
    c.translate(0, 430)
  }
  let basket = 480,
    target = 480,
    speed = 0,
    list = [],
    next = 0,
    score = 0,
    streak = 0,
    best = 0,
    flash = 0,
    hitX = 0,
    wind = 0,
    bursts = [],
    a = false,
    b = false
  let goal = [8, 14, 20][d],
    atlas = picture('icons')
  function stamp(id, x, y, w, angle = 0) {
    if (!atlas.naturalWidth) return
    let n = atlas.width / 4
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.drawImage(atlas, (id % 4) * n, Math.floor(id / 4) * n, n, n, -w / 2, -w / 2, w, w)
    c.restore()
  }
  controls.innerHTML =
    '<button id="left">‹ 左移</button><span>拖動籃子接落葉</span><button id="right">右移 ›</button>'
  pressKey(
    $('#left'),
    () => (a = true),
    () => (a = false),
  )
  pressKey(
    $('#right'),
    () => (b = true),
    () => (b = false),
  )
  function move(e) {
    if (!g.paused()) target = clamp(g.x(e), 61, 899)
  }
  cv.onpointerdown = cv.onpointermove = move
  listen(window, 'keydown', (e) => {
    if (e.code === 'ArrowLeft') a = true
    if (e.code === 'ArrowRight') b = true
  })
  listen(window, 'keyup', (e) => {
    if (e.code === 'ArrowLeft') a = false
    if (e.code === 'ArrowRight') b = false
  })
  g.sleep = () => {
    a = b = false
  }
  g.frame = (t, dt) => {
    c.clearRect(0, tall ? -430 : 0, 960, tall ? 1000 : 570)
    if (flash) {
      flash += dt
      c.fillStyle = 'rgba(255,191,84,' + Math.max(0, 0.46 - flash * 0.55) + ')'
      c.fillRect(0, tall ? -430 : 0, 960, tall ? 1000 : 570)
      for (let j = 0; j < 19; j++) {
        c.fillStyle = j % 2 ? '#f6b943' : '#be5338'
        c.beginPath()
        c.arc(
          hitX + sin(12 * j) * flash * 490,
          465 + Math.cos(j * 12) * flash * 490,
          Math.max(0, 42 - flash * 51),
          0,
          7,
        )
        c.fill()
      }
      if (flash > 0.82) finish(score, false, '碰到炸彈了！避開點著引線的黑色果實。')
      return
    }
    if (a || b) target = clamp(target + dt * 760 * (Number(b) - Number(a)), 61, 899)
    speed = target - basket
    basket += speed * (1 - Math.exp(-dt * 20))
    wind = sin(t * 1.27) * 42
    if (t >= next) {
      let x = 80 + Math.random() * 800,
        bomb = t > 2 && Math.random() < 0.15 + d * 0.036
      if (list.some((p) => p.bomb !== bomb && p.y < (tall ? -160 : 100) && Math.abs(p.x - x) < 170))
        x = x < 480 ? x + 350 : x - 350
      list.push({
        x,
        y: tall ? -460 : -32,
        bomb,
        gold: !bomb && Math.random() < 0.17,
        phase: Math.random() * 6,
      })
      next = t + (0.76 - d * 0.12) * (1 - t / 49)
    }
    for (let p of list) {
      p.y += dt * (157 + d * 54 + t * 9) * (tall ? 1.8 : 1)
      p.x = clamp(p.x + dt * (wind + 42 * sin(p.phase + t * 3)), 42, 918)
      if (p.gold) {
        c.fillStyle = '#ffe59e'
        c.beginPath()
        c.arc(p.x, p.y, 34, 0, 7)
        c.fill()
      }
      stamp(p.bomb ? 7 : 8, p.x, p.y, p.gold ? 77 : 68, 0.3 * sin(t * 4 + p.phase))
      if (p.y >= 456 && p.y < 511 && Math.abs(p.x - basket) < 68) {
        if (p.bomb) {
          hitX = p.x
          flash = 0.001
          fx(72, 0.32)
          if (!reduce) {
            burst(
              ...[
                cv.getBoundingClientRect().x + (hitX * cv.clientWidth) / 960,
                cv.getBoundingClientRect().bottom - 35,
              ],
              90,
            )
            app.animate(
              [
                { transform: 'translate(-8px,4px)' },
                { transform: 'translate(10px,-6px)' },
                { transform: 'translate(-5px,3px)' },
                { transform: 'none' },
              ],
              350,
            )
          }
          break
        }
        let gain = (p.gold ? 3 : 1) + (++streak % 5 === 0 ? 2 : 0)
        score += gain
        best = Math.max(best, streak)
        bursts.push({ x: p.x, age: 0, gain })
        p.y = 650
        fx(570 + streak * 20)
      } else if (p.y > 516 && !p.bomb) {
        p.y = 650
        streak = 0
      }
    }
    list = list.filter((p) => p.y < 606)
    canvasPet(c, S, streak > 3 ? 'happy' : 'look', t, basket, 521, 128)
    stamp(6, basket, 502, 132, clamp(speed / 650, -0.2, 0.2))
    for (let p of bursts) {
      p.age += dt
      c.fillStyle = '#fff7da'
      c.strokeStyle = '#514333'
      c.lineWidth = 7
      c.font = 'bold 38px Georgia'
      c.strokeText('+' + p.gain, p.x, 420 - p.age * 140)
      c.fillText('+' + p.gain, p.x, 420 - p.age * 140)
    }
    bursts = bursts.filter((p) => p.age < 0.6)
    hud.textContent =
      '落葉 ' + score + ' / ' + goal + '　連接 ' + streak + '　' + Math.max(0, Math.ceil(25 - t)) + ' 秒'
    if (t >= 25 && !flash) finish(score, score >= goal, '目標 ' + goal + ' 分，最佳連接 ' + best + ' 片。')
  }
}
