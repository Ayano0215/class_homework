// Recipes are short game prompts. Temperatures are normalized challenge values.
const recipes = [
  ['薄煎餅', '拌|拌勻蛋、牛奶和麵粉', '火55|中火煎出小氣泡', '翻|翻面，煎到金黃色'],
  ['法式吐司', '拌|打散雞蛋、牛奶和肉桂', '放|讓吐司浸入蛋奶液', '火48|小火煎香兩面'],
  ['滑炒蛋', '拌|打散蛋液', '火30|讓奶油在小火下融化', '拌|輕輕推拌到凝固'],
  ['起司蛋捲', '拌|攪勻雞蛋', '火47|煎出柔軟的蛋皮', '翻|加起司，將蛋皮對摺'],
  ['番茄濃湯', '切|把番茄和洋蔥切塊', '火68|烤軟蔬菜，加入高湯', '拌|打成滑順的濃湯'],
  ['蒜香番茄麵', '切|切番茄和大蒜', '火62|炒香蒜末，加入番茄', '拌|放入煮好的麵拌勻'],
  ['溫薯沙拉', '切|馬鈴薯切成小塊', '火73|煮至柔軟，瀝乾水分', '拌|趁溫熱拌入蔥花和醬汁'],
  ['烤起司三明治', '放|夾上起司，外側抹奶油', '火45|中小火烤到酥脆', '翻|翻面，讓起司融化'],
  ['蛋炒飯', '切|把蔥切成蔥花', '火80|熱鍋，把蛋炒散', '拌|加入熟飯和蔥花翻炒'],
  ['雞肉飯糰', '切|切碎熟雞肉與蔥', '拌|拌入美乃滋做餡', '放|包入熟米飯，壓實貼上海苔'],
  ['水果沙拉', '切|將洗淨的水果切塊', '放|分次將水果放入碗中', '拌|加入柳橙汁拌勻'],
  ['香蕉奶昔', '切|剝皮後把香蕉切片', '放|放入香蕉、杏仁奶和堅果醬', '拌|一起打到滑順'],
  ['小黃瓜三明治', '切|把小黃瓜切薄片', '拌|攪軟奶油乳酪', '放|在抹醬吐司上排好瓜片'],
  ['藍莓優格杯', '拌|拌勻檸檬汁與優格', '放|疊上麥片和優格', '放|擺上新鮮藍莓'],
  ['檸檬冰茶', '火66|加熱水，泡出紅茶', '切|將洗淨的檸檬切片', '放|冷卻後加冰塊與檸檬'],
  ['巧克力餅乾', '拌|打勻奶油、糖、蛋，拌入粉類與巧克力', '放|將麵團分成小份排好', '火74|烘烤到邊緣金黃'],
]
function plateDish(n) {
  // Bounds follow the actual painted edges, including the tall straw in cell 12.
  let cols = [12, 323, 627, 924, 1248],
    rows = [28, 337, 617, 928, 1238],
    x = cols[n % 4],
    y = rows[n >> 2],
    w = cols[(n % 4) + 1] - x,
    h = rows[(n >> 2) + 1] - y
  return `<svg class="dish" viewBox="${x} ${y} ${w} ${h}" aria-label="${recipes[n][0]}" role="img"><use href="#pantry"/></svg>`
}
function pantry() {
  return `<svg class="shelf" width="0" height="0"><defs><image id="pantry" href="${A.dishes}" width="1254" height="1254"/></defs></svg>`
}
function picnicMenu(choice, example, song) {
  example.innerHTML = pantry()
  choice.innerHTML = `<select id="option" aria-label="料理" hidden>${opts(
    recipes.map((r) => r[0]),
    song,
  )}</select><div class="menuDishes">${recipes
    .map(
      ([name], i) =>
        `<button data-meal="${i}" aria-pressed="${i === song}" ${bind(() => {
          song = i
          select()
        })}>${plateDish(i)}<span>${name}</span>${S.meals?.[i] ? '<b>✓</b>' : ''}</button>`,
    )
    .join('')}</div>`
  function select() {
    $('#option').value = song
    all('[data-meal]').forEach((el) => el.setAttribute('aria-pressed', +el.dataset.meal === song))
    $('#goal').textContent =
      recipes[song][0] +
      '　·　' +
      (S.meals?.[song] ? '最佳 ' + S.meals[song] + ' 分' : '還沒做過') +
      '　·　野餐籃 ' +
      Object.keys(S.meals || {}).length +
      '/16'
  }
  select()
}
function cookGame(g) {
  const { field, hud, controls, song, finish } = g,
    r = recipes[song]
  let step = 0,
    fault = 0,
    delay = 0
  field.innerHTML =
    pantry() +
    `<div id="cook"><div id="order">${plateDish(song)}<b>${r[0]}</b><small>${r
      .slice(1)
      .map((v) => v.split('|')[1])
      .join(
        '<br>',
      )}</small></div><div id="station"><h2></h2><canvas width="560" height="300" id="prep"></canvas><p id="prompt"></p><progress id="progress" max="1" value="0"></progress></div></div>`
  const cv = $('#prep'),
    c = cv.getContext('2d')
  let task,
    kind,
    done,
    amt,
    prev,
    angle,
    pos,
    heat,
    heatGoal,
    move,
    accum,
    t = 0
  const shades = [
    '#efd08a',
    '#e4aa62',
    '#ffc963',
    '#ffe19b',
    '#dc6950',
    '#dc6950',
    '#f0d490',
    '#efc77e',
    '#8bbd69',
    '#d89e77',
    '#df6f56',
    '#ffdc81',
    '#7fba7c',
    '#8d83bd',
    '#ffdf7c',
    '#be8051',
  ]
  const base = shades[song],
    ink = '#674536'
  function begin() {
    if (++step > 3) {
      let score = Math.max(40, 100 - fault * 4)
      S.meals ??= {}
      S.meals[song] = Math.max(S.meals[song] || 0, score)
      return finish(
        score,
        true,
        r[0] + '裝進野餐籃了！ 已做過 ' + Object.keys(S.meals).length + ' / 16 道。',
        plateDish(song),
      )
    }
    ;[task, kind] = r[step].split('|')
    hud.textContent = r[0] + '　' + step + ' / 3'
    $('#station h2').textContent = kind
    done = false
    amt = angle = accum = pos = t = 0
    prev = null
    heat = 12
    heatGoal = Number(task.slice(1))
    move = task[0]
    $('#prompt').textContent = {
      拌: '沿著碗邊畫兩圈，或按攪拌鍵 8 次',
      切: '沿虛線往下劃，或依序點亮起的切線',
      放: '拖食材進碗，或按放入鍵',
      火: '調整火力，讓指針留在綠色區域 2.5 秒',
      翻: '指針進入綠色區域時翻面',
    }[move]
    controls.innerHTML =
      move === '火'
        ? '<label>火力　<input type="range" id="heat" min="0" max="100" value="12" aria-label="火力"></label>'
        : btn({ 拌: '攪拌', 切: '切一刀', 放: '放入', 翻: '翻面' }[move], perform, 'dark', 'id="doCook"')
    $('#progress').value = 0
  }
  function perform() {
    if (done || g.paused()) return
    if (move === '翻') {
      if (Math.abs(pos - 65) > 15) {
        fault++
        fx(145)
        $('#prompt').textContent = '再試一次，等指針進入綠色區域'
        return
      }
      amt = 1
    } else if (move === '拌') {
      amt += 0.125
      angle += Math.PI / 2
    } else if (move === '切') amt += 0.25
    else if (move === '放') amt += 0.334
    fx(384 + amt * 200, 0.055)
  }
  function pointOf(e) {
    let b = cv.getBoundingClientRect()
    return [((e.clientX - b.x) * 560) / b.width, ((e.clientY - b.y) * 300) / b.height]
  }
  cv.onpointerdown = (e) => {
    if (done || g.paused()) return
    cv.setPointerCapture(e.pointerId)
    prev = pointOf(e)
    let [x, y] = prev
    if (move === '切' && Math.abs(x - (152 + Math.round(amt * 4) * 85)) < 45 && y >= 49 && y < 250) {
      perform()
      prev = null
    } else if (move === '拌') angle = Math.atan2(y - 144, x - 280)
    else if (move === '翻') perform()
    else if (move === '放' && Math.hypot(x - 85, y - 150) > 78) prev = null
  }
  cv.onpointermove = (e) => {
    if (!prev || done || g.paused()) return
    let [x, y] = pointOf(e)
    if (move === '拌' && Math.hypot(x - 280, y - 144) > 44) {
      let a = Math.atan2(y - 144, x - 280),
        delta = Math.atan2(sin(a - angle), Math.cos(a - angle))
      if (Math.abs(delta) < 1.1) {
        accum += delta
        amt = Math.max(amt, Math.abs(accum) / (Math.PI * 4))
      }
      angle = a
    }
    if (move === '切' && Math.abs(x - (152 + Math.round(amt * 4) * 85)) < 45 && prev[1] < 130 && y >= 130) {
      perform()
      prev = null
      return
    }
    prev = [x, y]
  }
  cv.onpointerup = (e) => {
    if (prev && move === '放' && Math.hypot(prev[0] - 345, prev[1] - 150) < 120) perform()
    prev = null
  }
  cv.onpointercancel = () => (prev = null)
  g.sleep = () => (prev = null)
  function shape(d, col, edge = ink, w = 4) {
    let p = new Path2D(d)
    c.fillStyle = col
    c.fill(p)
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = w
      c.stroke(p)
    }
  }
  function oval(x, y, w, h, col, line = 0) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 7)
    c.fillStyle = col
    c.fill()
    if (line) {
      c.lineWidth = line
      c.strokeStyle = ink
      c.stroke()
    }
  }
  function piece(x, y, k) {
    c.save()
    c.translate(x, y)
    c.rotate(0.22 * k)
    shape('M-32 -19Q-9 -33 31 -23Q41 2 28 28Q-6 34 -32 20Q-37 2 -32 -19Z', base)
    shape('M-24 -16Q-12 -22 15 -18L-13 -10Z', '#fff1b6', null)
    c.restore()
  }
  begin()
  g.frame = (_, dt) => {
    t += dt
    if (done) {
      delay -= dt
      if (delay <= 0) begin()
      return
    }
    c.clearRect(0, 0, 560, 300)
    c.lineCap = 'round'
    if (move === '切') {
      shape(
        'M29 50Q30 20 58 22L496 26Q532 26 528 59L526 247Q524 276 499 275L57 270Q24 271 26 246Z',
        '#e7b678',
      )
      for (let n = 0; n < 5; n++) {
        c.save()
        c.translate(111 + 85 * n, n < amt * 4 ? 167 : 144)
        shape('M-41 -58Q-4 -66 40 -57L41 55Q0 61 -40 53Z', base, ink, 2)
        oval(-20, -32, 7, 14, '#fff3b68a')
        c.restore()
      }
      for (let n = Math.round(amt * 4); n < 4; n++) {
        c.setLineDash([10, 9])
        c.strokeStyle = n === amt * 4 ? '#613222' : '#fffbe2'
        c.lineWidth = n === amt * 4 ? 8 : 5
        c.beginPath()
        c.moveTo(152 + n * 85, 54)
        c.lineTo(152 + n * 85, 246)
        c.stroke()
        c.setLineDash([])
      }
    } else if (move === '拌' || move === '放') {
      let cx = move === '放' ? 345 : 280
      oval(cx, 160, 160, 121, '#619486', 4)
      oval(cx, 143, 167, 122, '#fbf2d3', 4)
      oval(cx, 145, 146, 103, base, 2)
      if (move === '放') {
        for (let k = 0; k < Math.round(amt * 3); k++) piece(cx - 66 + 68 * k, 150 + sin(k * 4) * 28, k)
        piece(...(prev || [85, 150]), amt * 3)
      } else {
        c.save()
        c.translate(cx, 144)
        c.scale(1, 0.68)
        c.rotate(angle)
        c.strokeStyle = '#fff4ca'
        c.lineWidth = 10
        c.beginPath()
        c.arc(0, 0, 87, 0.6, 4.6)
        c.stroke()
        c.beginPath()
        c.arc(0, 0, 52, 3, 6.2)
        c.stroke()
        c.restore()
        c.save()
        c.translate(cx + 92 * Math.cos(angle), 144 + 65 * sin(angle))
        c.rotate(0.53)
        shape('M-10 -8L-12 -120Q-3 -139 12 -120L10 -8Z', '#b57d50')
        oval(0, 0, 24, 32, '#d69a63', 4)
        c.restore()
      }
    } else {
      if (move === '火') {
        heat += (+$('#heat').value - heat) * (1 - Math.exp(-dt * 4))
        pos = heat
        if (Math.abs(pos - heatGoal) < 10) amt += dt / 2.5
        else if (pos > heatGoal + 13) {
          accum += dt
          if (accum > 0.6) {
            fault++
            accum = 0
            $('#prompt').textContent = '太熱了，往左調小火力。'
          }
        } else accum = 0
      } else pos = 50 + 48 * sin(t * 2.65)
      const target = move === '火' ? heatGoal : 65,
        spread = move === '火' ? 10 : 15
      shape('M350 108L504 87Q533 101 507 120L351 139Z', '#b37449')
      oval(266, 129, 150, 94, '#494341', 5)
      oval(266, 114, 149, 92, '#78726b', 5)
      oval(266, 112, 119, 68, base, 3)
      for (let i = 0; i < 7; i++)
        oval(
          265 + sin(i * 3.7) * 86,
          114 + Math.cos(4 * i) * 38,
          3 + Math.abs(sin(t * 4 + i)) * 5,
          4,
          '#fff8d5',
        )
      c.fillStyle = '#e2b997'
      c.fillRect(40, 254, 480, 22)
      c.fillStyle = '#4e8b63'
      c.fillRect(40 + 4.8 * (target - spread), 254, 9.6 * spread, 22)
      c.fillStyle = ink
      c.fillRect(36 + pos * 4.8, 242, 8, 44)
    }
    $('#progress').value = amt
    if (amt >= 0.999) {
      done = true
      prev = null
      delay = 0.5
      $('#prompt').textContent = '完成！'
      fx(840)
      if (!reduce)
        cv.animate(
          move === '翻'
            ? [{ transform: 'rotateX(0)' }, { transform: 'rotateX(360deg)' }]
            : [{ scale: 1 }, { scale: 1.035 }, { scale: 1 }],
          410,
        )
    }
  }
}
