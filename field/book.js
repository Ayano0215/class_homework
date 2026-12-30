const qSlides = [
  ['海岸的笑臉', 6, '海灣燈塔前的短尾矮袋鼠，黑鼻子下的嘴角微微上揚。'],
  ['一口嫩葉', 2, '一隻短尾矮袋鼠用前掌扶著細枝吃葉子。'],
  ['袋口的小臉', 4, '林間的母獸和從育兒袋探頭的幼獸。'],
  ['月下的小徑', 3, '月亮升起後，短尾矮袋鼠跳過沙地。'],
]
const qNo = (n) => String(n).padStart(2, '0')
function qEntry() {
  let g = guest()
  if (!S.name && !member) S = { ...fresh(), ...g, name: g.name || '旅人' }
  go('discovery')
}
function discovery() {
  let page = -1,
    motion = !reduce,
    carousel,
    slide = 0
  const b = (label, fn, cls = '', attrs = '') =>
    `<button type="button" class="${cls}" ${bind(fn)} ${attrs}>${label}</button>`
  const photo = (n) => `<div role="img" aria-label="${qSlides[n][2]}" class="qPrint qPic${n}"></div>`
  const title = '<div class="qMast">Quokka Post</div>'
  const link = (i) =>
    `<a href="${qSources[i][1]}" target="_blank" rel="noopener noreferrer">${qSources[i][0]} ↗</a>`
  const head = (a, d, c) => `<div class="qImprint"><span>${a}</span><span>${d}</span><span>${c}</span></div>`
  const section = (a, c) => `<div class="qSection"><b>${a}</b><em>${c}</em></div>`
  const leaf = `<svg class="qLeaf" viewBox="0 0 110 108" aria-hidden="true" stroke-linejoin="round"><g stroke="#fcf4d6" stroke-width="10" fill="#9fba53"><path d="M49 53Q-3 57 13 27Q20 14 42 32Q27 -1 55 8Q73 11 59 42Q84 12 96 33Q106 54 64 54Q100 69 79 85Q61 94 55 62Q51 81 34 99L27 91Q45 72 49 60Q22 92 10 67Q8 54 49 53Z"/></g><path d="M52 54L30 36M52 54L52 22M52 54L81 38M52 54L73 72M52 54L25 67" stroke="#55622e" fill="none" stroke-width="3"/></svg>`
  app.innerHTML = `<div id="qRoom">
 <div class="qBar">${b('‹ 回島', () => go('island'))}${b('島嶼目錄', menu)}<span>自然觀察所</span>${b('重看開書', openCover, '', 'id="qAgain"')}${b('設定', settings)}</div>
 <div id="qShell"><div id="qBinder"><div id="qSpread"></div><div class="qWire" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
 <div id="qCover" aria-hidden="true"><div class="qInside"></div><div class="qLeather"><i></i>${leaf}<div class="qPlate">${title}<b>短尾矮袋鼠觀察手冊</b></div><div class="qPortrait">${photo(0)}</div><div class="qBelt"></div><i></i></div></div>
 </div></div><div class="qFoot"></div></div>`
  const room = $('#qRoom'),
    spread = $('#qSpread'),
    binder = $('#qBinder')
  function openCover() {
    if (reduce) return
    binder.classList.remove('qOpening')
    void binder.offsetWidth
    binder.classList.add('qOpening')
    $('#qCover').onanimationend = (e) => {
      if (e.target.id === 'qCover') binder.classList.remove('qOpening')
    }
  }
  function stop() {
    let old = carousel
    if (!old) return
    carousel = null
    old.pause()
    setTimeout(() => old.dispose(), 1150)
  }
  clean.push(stop)
  function front() {
    return `<div class="qFront">${head('QUOKKA ISLAND', '自然觀察所', 'VOL. 01')}${title}<h1>認識短尾矮袋鼠</h1>
  <div class="carousel slide" id="qShow" aria-label="野外插畫輪播" aria-roledescription="輪播">
  <div class="carousel-inner">${qSlides.map(([cap, num], i) => `<div class="carousel-item ${slide === i ? 'active' : ''}">${b(photo(i), () => turn(num), 'qStoryPic', 'aria-label="閱讀專題 ' + qDesk[num].name + '"')}</div>`).join('')}</div></div>
  <div class="qCaption">${b('‹', () => carousel.prev(), 'qArr', 'aria-label="上一張插圖"')}<span id="qLabel"></span>${b('›', () => carousel.next(), 'qArr', 'aria-label="下一張插圖"')}${b('暫停', () => setMotion(!motion), '', 'id="qPause"')}</div>
  <p class="qLead">牠有一張像在微笑的臉，還有一條能儲存脂肪的短尾巴。一起往西澳的灌叢裡走，看看這位夜行鄰居如何吃飯、帶孩子，度過漫長的夏天。</p>
  <div class="qLatin">Setonix brachyurus <span>袋鼠科</span></div></div>`
  }
  function setMotion(v) {
    motion = v
    if (!carousel) return
    $('#qPause').textContent = motion ? '暫停' : '播放'
    if (motion) carousel.cycle()
    else carousel.pause()
  }
  function mount() {
    const el = $('#qShow')
    carousel = new QuokkaCarousel.default(el, {
      touch: true,
      pause: false,
      keyboard: true,
      interval: 4500,
      wrap: true,
    })
    const caption = () =>
      ($('#qLabel').innerHTML = '<b>' + qNo(slide + 1) + '</b> / 04　' + qSlides[slide][0])
    el.addEventListener('slide.bs.carousel', (e) => {
      if (el.isConnected) {
        slide = e.to
        caption()
      }
    })
    caption()
    setMotion(motion)
  }
  function index() {
    return `<div class="qIndex">${section('觀察書籤', 'Field guide')}
  <div class="qTabs">${qDesk.map((o, i) => b(`<span class="qRibbon" style="--c:${o.color}">${qNo(i + 1)}</span><strong>${o.name}${S.observed?.includes(i) ? ' ✓' : ''}</strong><small>${o.hint}</small>`, () => turn(i), 'qTab')).join('')}</div>
  <div class="qIndexBase"><span>觀察 ${S.observed?.length || 0}/8　·　24 篇筆記</span>${b('資料來源', () => modal('觀察資料來源', `<div class="qRefs"><p>圖像為情境插畫。點選篇名可讀原文。</p>${qSources.map((_, i) => link(i)).join('')}</div>`), 'qRef')}</div></div>`
  }
  function article(n) {
    const o = qDesk[n]
    return `<div class="qArticle">${head('QUOKKA POST', '第 ' + qNo(n + 1) + ' 章', o.name)}
  <h1>${o.title}</h1>${photo(o.art)}<p class="qIntro">${o.lead}</p>
  ${o.text.map(([h, t]) => `<h3>${h}</h3><p>${t}</p>`).join('')}
  <details class="qRefs"><summary>本章資料來源（${o.refs.length}）</summary>${o.refs.map(link).join('')}</details>
  ${b('動手觀察', () => toggleLab(true), 'qInk qOnly')}</div>`
  }
  function exercise(n) {
    const o = qDesk[n],
      q = o.quiz
    return `<div class="qActivity">${section(o.activity, 'Field notes')}
  <div id="qLab"></div><div class="qQuiz"><h3>讀完猜一猜</h3>
  <p>${q[0]}</p><div>${q
    .slice(1, 3)
    .map((v, i) =>
      b(
        v,
        (ev, btn) => {
          all('.qQuiz button').forEach((x) => x.removeAttribute('data-result'))
          btn.dataset.result = q[3] === i ? 'ok' : 'no'
          $('#qAnswer').textContent = (q[3] === i ? '答對了！' : '再想一想。') + q[4]
          if (q[3] === i) {
            S.observed ??= []
            if (!S.observed.includes(n)) {
              S.observed.push(n)
              S.coins++
              eventLog('完成觀察 · ' + o.name)
              $('#qAnswer').textContent += '　第一次答對，島幣 +1！'
            }
          }
          $('#qAnswer').scrollIntoView({ block: 'nearest' })
        },
        'qInk',
      ),
    )
    .join('')}</div><p id="qAnswer" role="status"></p></div></div>`
  }
  function extra(n) {
    if (n === 6) {
      const clues = [
        ['牠走近背包', '把食物收好，留出通道。靠近背包不能證明牠需要餵食。'],
        ['牠閉上眼睛', '退到步道上，別叫醒牠。白天躲在陰涼處休息是常見行為。'],
        ['我想拍近照', '用變焦取景。不要拿食物吸引牠，也別為了構圖擋住牠的去路。'],
      ]
      $('#qLab').innerHTML =
        `<div class="specimen">${pet('curious', { fur: 0 })}</div><p id="read" role="status">點選遇到的情況，看看可以怎麼做。</p><div class="qButtons">${clues.map(([a, t]) => b(a, () => ($('#read').textContent = t), 'qInk')).join('')}</div>`
    } else {
      $('#qLab').innerHTML =
        `<div class="qCount">模擬調查　·　同一台相機<b>12 次經過</b><label>拍攝天數　<output id="qDays">3</output> 晚<input aria-label="拍攝天數" type="range" min="1" max="12" value="3"></label><strong id="qRate"></strong></div>
   <p>同樣的紀錄次數，分攤到更多晚，每晚的平均就變少了。計算的是經過次數，同一隻可能重複入鏡。</p>`
      let r = $('.qCount input')
      r.oninput = () => {
        $('#qDays').textContent = r.value
        $('#qRate').textContent = '平均每晚 ' + +(12 / r.value).toFixed(2) + ' 次'
      }
      r.oninput()
    }
  }
  function toggleLab(v) {
    spread.scrollTop = 0
    room.classList.toggle('qDoing', v)
    $('#qSwitch').textContent = v ? '讀專題' : '動手觀察'
  }
  function render() {
    stop()
    spread.scrollTop = 0
    room.classList.remove('qDoing')
    room.dataset.mode = page === -1 ? 'toc' : 'story'
    room.style.setProperty('--accent', qDesk[page]?.color || '#ba482f')
    spread.innerHTML = `<div class="qPage qLeft" tabindex="0">${page === -1 ? front() : article(page)}</div><div class="qPage qRight" tabindex="0">${page === -1 ? index() : exercise(page)}</div>`
    $('.qFoot').innerHTML =
      page === -1
        ? b('開始閱讀　›', () => turn(0), 'qStart')
        : b('‹ 上一頁', () => turn(page - 1)) +
          b('書籤目錄', () => turn(-1)) +
          b('動手觀察', () => toggleLab(!room.classList.contains('qDoing')), 'qOnly', 'id="qSwitch"') +
          '<span>' +
          qNo(page + 1) +
          ' / 08</span>' +
          b(page < 7 ? '下一頁 ›' : '回目錄', () => turn(page < 7 ? page + 1 : -1))
    if (page === -1) mount()
    else if (page < 6) qLab(page)
    else extra(page)
  }
  function turn(n) {
    if (n === page || n > 7 || n < -1) return
    binder.classList.remove('qOpening')
    binder.querySelector('.qTurn')?.remove()
    if (!reduce) {
      let sheet = document.createElement('div')
      sheet.className = 'qTurn ' + (n > page ? 'qForward' : 'qBack')
      sheet.setAttribute('aria-hidden', 'true')
      sheet.innerHTML = '<div>Quokka Post</div><div>自然觀察所</div>'
      binder.append(sheet)
      setTimeout(() => sheet.remove(), 660)
    }
    page = n
    render()
  }
  onKey = (e) => {
    if (e.target.closest('.carousel') || e.target.tagName === 'SUMMARY') return
    if (e.key === 'ArrowRight') turn(page === 7 ? -1 : page + 1)
    if (e.key === 'ArrowLeft' && page >= 0) turn(page - 1)
    if (e.key === 'Escape') page < 0 ? go('island') : turn(-1)
  }
  let start
  spread.addEventListener(
    'touchstart',
    (e) => {
      start =
        e.touches.length === 1 && !e.target.closest('.carousel,button,input,a,.specimen,summary')
          ? e.touches[0]
          : null
    },
    { passive: true },
  )
  spread.addEventListener(
    'touchend',
    (e) => {
      if (!start) return
      let dx = e.changedTouches[0].clientX - start.clientX,
        dy = e.changedTouches[0].clientY - start.clientY
      start = null
      if (Math.abs(dx) > 65 && Math.abs(dx) > 1.8 * Math.abs(dy))
        turn(dx < 0 ? (page === 7 ? -1 : page + 1) : Math.max(-1, page - 1))
    },
    { passive: true },
  )
  let lastReduce = reduce
  tick = () => {
    if (lastReduce !== reduce) {
      lastReduce = reduce
      setMotion(!reduce)
      $('#qAgain').disabled = reduce
    }
  }
  render()
  $('#qAgain').disabled = reduce
  openCover()
}
