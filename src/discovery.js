function discovery(tab = 0) {
  let names = ['認識身體', '棲息地', '吃什麼', '一天生活', '成長紀錄', '生態保育'],
    note = '',
    pic = '',
    buttons = ''
  const show = (x, mode = 'curious') => {
    $('#read').textContent = x
    act(mode)
  }
  if (!tab) {
    pic =
      pet('curious', { ...S, shirt: 0, hat: 0 }) +
      [
        [82, 10, '耳朵', '一雙圓耳朵能捕捉草叢裡的聲響。'],
        [5, 43, '嘴鼻', '臉型和喘氣時張開的嘴，讓牠看起來像在微笑。單看嘴角，無法得知牠開不開心。'],
        [12, 86, '後腳', '有力的後肢能一起蹬地跳躍，前腳可以抓住食物。'],
        [94, 80, '尾巴', '和不少袋鼠親戚相比，牠的尾巴短得多，這也是中文名字的由來。'],
      ]
        .map(([x, y, n, a]) =>
          at(
            x,
            y,
            btn(
              n,
              () => {
                show(a)
                $('.pet').dataset.mode = ''
                $('.pet').style.transformOrigin = x + '% ' + y + '%'
                $('.pet').animate([{ scale: 1 }, { scale: 1.38 }, { scale: 1.38 }, { scale: 1 }], {
                  duration: reduce ? 1 : 1700,
                })
              },
              'pin',
            ),
          ),
        )
        .join('')
    note = '我是短尾矮袋鼠，學名 Setonix brachyurus。點一個身體部位，靠近看看。'
  } else if (tab == 1) {
    pic =
      `<svg viewBox="0 0 360 320" stroke="#222" stroke-linejoin="round" stroke-width="2"><path fill="#efcf8a" d="M19 135L42 116L69 108L78 84L99 78L119 46L132 58L146 53L158 36L182 29L191 35L213 31L206 49L201 60L234 81L251 55L257 14L267 32L272 63L292 87L295 109L321 138L330 168L318 201L300 227L294 251L270 260L257 251L247 261L229 248L219 221L211 229L202 214L187 201L159 199L121 215L96 218L83 232L49 237L37 231L42 214L25 189L13 155L25 162Z M252 278L283 277L271 302L258 297Z"/><path fill="#4b927c" d="M41 210Q65 230 98 217L83 232L49 237L37 231Z"/><path stroke-dasharray="4 3" fill="none" d="M136 55V208M137 149H236V72M209 149V225M236 183H326M239 221Q261 242 301 232"/><g stroke="none" font-size="13"><text x="52" y="159">西澳洲</text><text x="158" y="110">北領地</text><text x="241" y="140">昆士蘭</text><text x="153" y="177">南澳洲</text><text x="243" y="207">新南威爾斯</text><text x="245" y="240">維州</text><text x="175" y="288">塔斯馬尼亞</text></g></svg>` +
      at(
        13,
        67,
        btn('西南部', () => show('西澳大陸西南部仍有分散族群，潮濕而茂密的植被能提供掩護。'), 'pin'),
      )
    note = '找找西澳洲的西南角。深色為示意範圍，並非精確分布界線。'
    buttons = row(
      btn('羅特尼斯島', () => show('伯斯外海的 Wadjemup，有灌叢、鹽湖與沙丘，是重要棲息地。')),
      btn('鮑德島', () => show('西澳南岸的 Bald Island 也有短尾矮袋鼠族群。')),
    )
  } else if (tab == 2) {
    pic = pet()
    note = '把食物拖給虛擬夥伴，也可以直接點選。野外請保持距離，不碰觸、不餵食。'
    buttons = row(
      ...['嫩葉', '麵包', '起司', '種子'].map((n, i) =>
        btn(art([8, 9, 10, 4][i]) + n, (e, b) => feed(i, b), 'foodbtn'),
      ),
    )
  } else if (tab == 3) {
    pic = pet('sleep')
    note = '中午，找片有遮蔭的灌叢休息。作息會隨環境變化。'
    buttons =
      '<label>觀察時間　<output>12</output> 時<br><input type="range" min="0" max="23" value="12" id="clock"></label>'
  } else if (tab == 4) {
    pic = '<div id="joey">' + pet('sleep', { fur: 1 }) + '</div>'
    note = '剛出生的幼獸還沒長齊毛，會進入育兒袋吸奶。'
    buttons = choose(['袋中', '探頭', '離袋', '成年'], 0, (i) => grow(i))
  } else {
    pic = pet()
    note = '如果生活的地方改變，牠會遇到什麼困難？'
    buttons = row(
      ...['清除灌叢', '狐狸出沒', '恢復植被', '媽媽會丟寶寶？'].map((v, i) =>
        btn(v, () => {
          show(
            [
              '掩護和食物減少，移動時也更容易被發現。',
              '在西澳大陸，外來狐狸和野貓會捕食牠們。',
              '恢復原生灌叢，可以讓覓食和躲藏的空間慢慢連起來。',
              '危急時育兒袋可能鬆開，幼獸因而掉出。沒有證據顯示媽媽會瞄準天敵把幼獸扔出去。',
            ][i],
            ['shy', 'shock', 'happy', 'curious'][i],
          )
          $('.specimen').style.background = i === 2 ? 'url(' + A.forest + ') center/cover' : ''
        }),
      ),
    )
  }
  app.innerHTML =
    scene('forest') +
    bar() +
    `<div class="page">${panel('自然觀察所　·　0' + (tab + 1), `<div class="spread"><div><div class="specimen">${pic}</div></div><div><small>FIELD NOTES　/　QUOKKA</small><h2>${names[tab]}</h2><p id="read">${note}</p>${buttons}</div></div><hr>${choose(names, tab, (i) => discovery(i))}`, 'book', () => go('island'))}</div>`
  if (tab === 3)
    $('#clock').oninput = (e) => {
      let h = +e.target.value
      $('output').textContent = h
      let awake = h >= 18 || h <= 5
      show(awake ? '天色暗了，出來活動，吃草和灌木嫩芽。' : '白天多半躲在陰影裡，也可能短暫活動。')
      $('.pet').dataset.mode = awake ? 'eat' : 'sleep'
    }
  if (tab === 4) grow(0)
  all('.foodbtn').forEach((b, i) => {
    let origin
    drag(
      b,
      (e) => {
        b.style.translate = `${e.clientX - origin[0]}px ${e.clientY - origin[1]}px`
      },
      (e) => {
        b.style.translate = ''
        let r = $('.pet').getBoundingClientRect()
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
          feed(i, b)
      },
      (e) => (origin = point(e)),
    )
  })
  function feed(i, b) {
    let ok = i == 0 || i == 3
    show(
      ok ? '答對了！牠會吃葉子、灌木嫩芽和種子。' : '不要呀！人類加工食物不適合牠的消化系統。',
      ok ? 'eat' : 'mad',
    )
    if (!ok && !reduce)
      b.animate(
        [{ translate: '0 0' }, { translate: '-40px -100px', rotate: '70deg' }, { translate: '0 0' }],
        550,
      )
  }
  function grow(i) {
    $('#joey').innerHTML = pet(i === 0 ? 'sleep' : 'curious', { fur: [1, 1, 0, 2][i], age: 3 - i })
    let p = $('#joey .pet')
    p.style.width = [48, 65, 80, 98][i] + '%'
    if (i < 2)
      $('#joey').insertAdjacentHTML(
        'beforeend',
        '<svg viewBox="0 0 220 100" style="position:absolute;bottom:0;left:0;width:100%"><path d="M4 5Q105 58 216 4Q205 96 105 97Q8 91 4 5Z" fill="#d99d6b" stroke="#222" stroke-width="3"/></svg>',
      )
    all('button[aria-pressed]')
      .slice(0, 4)
      .forEach((b, j) => b.setAttribute('aria-pressed', j === i))
    show(
      [
        '幼獸毛還沒長齊，藏在育兒袋內吸奶。',
        '毛漸漸長出來，開始從袋口看看世界。',
        '能離袋活動後，仍會跟在母獸身邊。',
        '後肢和身體發育成熟，可以獨立生活。',
      ][i],
    )
  }
}
