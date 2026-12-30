async function photo() {
  const cv = document.createElement('canvas')
  cv.width = 720
  cv.height = 440
  let c = cv.getContext('2d'),
    sceneName = current
  async function img(src) {
    let i = new Image()
    i.src = src
    await i.decode()
    return i
  }
  let land = current == 'island',
    bg = await img(land ? A.island : A.home)
  if (land)
    c.drawImage(
      bg,
      (camera / 3840) * bg.width,
      0,
      Math.min(bg.width, (((innerWidth / innerHeight) * 1080) / 3840) * bg.width),
      bg.height,
      0,
      0,
      720,
      400,
    )
  else c.drawImage(bg, 0, 0, 720, 400)
  let sprite = $('.pet canvas')
  if (sprite) c.drawImage(sprite, 253, 110, 213, 284)
  act('camera', 2200)
  c.fillStyle = 'white'
  c.fillRect(0, 400, 720, 40)
  c.fillStyle = '#222'
  c.font = 'bold 18px serif'
  c.fillText(day() + '     /     ' + S.pet + '     ·     ' + places[sceneName], 20, 425)
  S.pics.unshift(cv.toDataURL('image/jpeg', 0.78))
  S.pics = S.pics.slice(0, 12)
  eventLog('拍了一張紀念照')
  msg('已收進手帳 · 保留最近 12 張')
}
function trophies() {
  const records = Object.entries(S.games)
    .map(([k, v]) => '<p>' + art(gameIcons[titles.indexOf(k)] ?? 13) + esc(k) + '　' + esc(v) + '</p>')
    .join('')
  const meals = recipes
    .map(([name], n) => (S.meals?.[n] ? `<p>${plateDish(n)} ${name}　${esc(S.meals[n])} 分</p>` : ''))
    .join('')
  const races = hillMaps
    .map(([name], n) => {
      let r = S.trips?.[n]
      return r ? `<p>${name}　最快 ${esc(r.seconds)} 秒　${esc(r.mail)}/10 封</p>` : ''
    })
    .join('')
  const tunes = tracks
    .map((name, n) =>
      diffNames
        .map((mode, j) => {
          let t = S.tunes?.[n + '-' + j]
          return t ? `<p>${name} · ${mode}　${esc(t.rate)}%　連擊 ${esc(t.best)}</p>` : ''
        })
        .join(''),
    )
    .join('')
  return (
    '<div class="records">' +
    (records || '完成挑戰，收集島幣和紀念貼紙。') +
    (meals ? pantry() + '<h3>我的野餐籃</h3>' + meals : '') +
    (races ? '<h3>山丘郵路</h3>' + races : '') +
    (tunes ? '<h3>演奏紀錄</h3>' + tunes : '') +
    btn('回遊樂森林', () => go('play')) +
    '</div>'
  )
}
function journal(i = 0) {
  let pages = ['登島紀錄', '心情日曆', '旅途收藏', '遊戲成就', '剪貼相簿', '成長紀錄']
  let html = [
    `<div class="specimen">${pet('camera', S)}</div><h3>${esc(S.pet)}</h3>`,
    Object.entries(S.moods)
      .reverse()
      .map(([d, m]) => `<p>${esc(d)} · ${esc(m)}</p>`)
      .join('') || '寄一封信，記下今天的心情。',
    `<h3>自然觀察　${S.observed?.length || 0} / 8</h3>${(S.observed || []).map((i) => esc(qDesk[i]?.name)).join(' · ') || '翻開手冊，完成章末的猜一猜。'}<p>${btn('翻閱手冊', () => go('discovery'))}</p><h3>足跡</h3>${S.places.map((k) => places[k]).join(' · ')}<hr><h3>圖鑑</h3>${S.finds.map((n) => art({ 斑蝶: 15, 海玻璃: 5, 橡實: 4 }[n]) + esc(n)).join(' ') || '試著點點地圖上的小東西。'}<hr>小屋收藏　${S.owned.map((n) => art(n - 1)).join('')}`,
    trophies(),
    '<div id="scrap">' +
      (!S.pics.length ? '去小屋或島嶼地圖拍張照吧。' : '') +
      S.pics
        .slice(0, 3)
        .map((p, j) => `<img alt="旅行相片" src="${esc(p)}" style="left:${6 + j * 10}%;top:${6 + j * 18}%">`)
        .join('') +
      S.stickers.map((v, j) => at(v.x, v.y, art(v.i), 'font-size:23px')).join('') +
      '</div>',
    S.log.map((l) => '<p class="note">' + esc(l) + '</p>').join('') || '第一天，剛好遇見你。',
  ][i]
  let extra =
    i == 4
      ? row(
          ...[
            ...new Set([
              4,
              8,
              11,
              15,
              ...titles.map((k, n) => (S.games[k] ? gameIcons[n] : null)).filter((n) => n != null),
            ]),
          ].map((n) =>
            btn(art(n), () => {
              S.stickers.push({ i: n, x: 55, y: 45 })
              save()
              journal(i)
            }),
          ),
          btn('重貼', () => {
            S.stickers = []
            S.coords = []
            save()
            journal(i)
          }),
          btn('所有照片', () =>
            modal(
              '相簿',
              S.pics
                .map(
                  (p) =>
                    `<a href="${esc(p)}" download="Quokka.jpg"><img width="90%" alt="點擊下載" src="${esc(p)}"></a>`,
                )
                .join('') || '尚未拍照',
            ),
          ),
          btn('列印 / PDF', () => window.print()),
        )
      : row(btn(art(2) + ' 信箱', mailbox), btn('我的星空', stars))
  app.innerHTML =
    scene('home') +
    bar() +
    `<div class="page">${panel('旅行手帳　/　' + pages[i], `<div class="spread"><div style="max-height:49vh;overflow:auto;padding-top:3vh">${html}</div><div>${art(1)}<h2>${esc(S.name)} 的旅程</h2><p>初次登島　${esc(S.first)}<br>相伴 ${S.days} 天　·　親密 ${S.love}</p>${extra}</div></div><hr>${choose(pages, i, (j) => journal(j))}`, 'book', () => go('island'))}</div>`
  if (i == 4)
    all('#scrap>*').forEach((el, j) => {
      let p =
        el.tagName == 'IMG'
          ? ((S.coords ??= [])[j] ??= { x: 6 + j * 10, y: 6 + j * 18 })
          : S.stickers[j - Math.min(3, S.pics.length)]
      function pos() {
        el.style.left = p.x + '%'
        el.style.top = p.y + '%'
      }
      pos()
      el.ondragstart = () => false
      drag(
        el,
        (e) => {
          let r = $('#scrap').getBoundingClientRect()
          p.x = clamp(
            ((e.clientX - r.left) / r.width) * 100 - (el.tagName == 'IMG' ? 32 : 0),
            4,
            el.tagName == 'IMG' ? 34 : 95,
          )
          p.y = clamp(((e.clientY - r.top) / r.height) * 100 - 12, 4, el.tagName == 'IMG' ? 54 : 92)
          pos()
        },
        save,
      )
    })
}
function about() {
  app.innerHTML =
    scene('cover') +
    `<div class="page leftpage">${panel('關於這座島', `<div style="text-align:left;line-height:2"><p>最初想做這個網站的原因很簡單。<br>我很喜歡 Quokka。</p><p>每次看見牠們像在微笑的樣子，我的心情就會好一點。後來我想，今天過得不太順利的人，會不會也需要這樣的片刻？</p><p>於是，我建立了這座島。</p><p>你可以陪牠玩，或找個地方坐下來。那些還不知道該跟誰說的話，也可以先放在這裡。</p><p>希望有一天，你再回到島上，還能找到曾經的自己。</p></div>${btn('回去走走', () => go(S.created ? 'island' : 'welcome'))}`, '', null)}</div>` +
    at(78, 74, pet('comfort'), 'width:min(23vw,34vh);z-index:-1')
}
