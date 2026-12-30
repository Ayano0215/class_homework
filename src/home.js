function studio() {
  let draft = { ...S },
    category = 'shirt',
    which = 'suit',
    brush = 4,
    paintColor = '#563432'
  function render() {
    let offset = $('.paper')?.scrollTop || 0,
      offset2 = $('.paper section')?.scrollTop || 0
    app.innerHTML =
      scene('home') +
      `<div class="page">${panel(
        '島上的裁縫室',
        `<div class="spread"><div><div id="model" style="width:min(52vw,28vh,280px);position:relative;margin:auto">${pet('still', draft)}<canvas id="draw" width="240" height="275" style="position:absolute;inset:0;width:100%;height:100%;cursor:crosshair"></canvas></div>
 ${choose(['畫衣服', '畫表情'], which == 'suit' ? 0 : 1, (i) => {
   which = i ? 'face' : 'suit'
   render()
 })}
 <div class="row swatches">${['#563432', '#ff827f', '#ffd053', '#74bb92', '#68b7df', '#fff9ed']
   .map(
     (v, i) =>
       '<button aria-label="筆色 ' +
       (i + 1) +
       '" style="background:' +
       v +
       '" ' +
       bind((e, b) => {
         paintColor = v
         all('.swatches button').forEach((z) => z.classList.toggle('picked', z == b))
       }) +
       '></button>',
   )
   .join(
     '',
   )}</div><p>${btn('試穿', () => actionBook(draft))} ${btn('細筆', () => (brush = 2))} ${btn('粗筆', () => (brush = 7))} ${btn(
   '清除此層',
   () => {
     draft[which] = ''
     render()
   },
 )}</p></div><div>
 <label>夥伴的名字　<input id="petname" maxlength="10" value="${esc(draft.pet)}"></label>
 <br><label>整套試穿　<select id="outfits"><option value="">選擇造型</option>${Q2.styles.map(([title], i) => '<option value="' + i + '">' + title.replace(/^\d+　/, '') + '</option>').join('')}</select></label>
 <div class="wardCats">${choose(
   ['毛色', '上衣', '頭飾', '配件'],
   Object.keys(garments).indexOf(category),
   (i) => {
     category = Object.keys(garments)[i]
     render()
   },
 )}</div>
 <div class="wardList">${choose(garments[category], draft[category] || 0, (i) => {
   draft[category] = i
   draft.pose = null
   render()
 })}</div>
 <p class="wearing">${Object.entries(garments)
   .map(([k, v]) => v[draft[k] || 0])
   .join(' · ')}</p>
 <div class="row">${btn('我的衣架', () => rack(draft, render))}${btn('看動作', () => actionBook(draft))}</div>
 <hr>${btn(
   '穿好了，出發！',
   async () => {
     if (!draft.pet.trim()) return msg('請取個名字')

     S = { ...draft, created: true }
     if ((await save()) === false) return
     go('island')
   },
   'dark',
 )}</div></div>`,
        'book',
        S.created ? () => go('home') : () => go('login'),
      )}</div>`
    $('.paper').scrollTop = offset
    $('.paper section').scrollTop = offset2
    $('#outfits').onchange = (e) => {
      if (e.target.value === '') return
      const [, pose, fur, shirt, hat, accessory] = Q2.styles[+e.target.value]
      Object.assign(draft, { fur, shirt, hat, accessory, pose })
      render()
      actionBook(draft)
    }
    $('#petname').oninput = (e) => (draft.pet = e.target.value)
    let cv = $('#draw'),
      c = cv.getContext('2d'),
      last
    if (draft[which]) {
      let i = new Image()
      i.onload = () => c.drawImage(i, 0, 0)
      i.src = draft[which]
    }
    drag(
      cv,
      (e) => {
        let r = cv.getBoundingClientRect(),
          x = ((e.clientX - r.x) * 240) / r.width,
          y = ((e.clientY - r.y) * 275) / r.height
        if (
          which === 'face' ? y < 44 || y > 135 || x < 70 || x > 169 : y < 151 || y > 212 || x < 66 || x > 172
        ) {
          last = null
          return
        }
        c.lineWidth = brush
        c.lineCap = 'round'
        c.strokeStyle = paintColor
        c.beginPath()
        c.moveTo(...(last || [x + 0.1, y]))
        c.lineTo(x, y)
        c.stroke()
        last = [x, y]
      },
      () => {
        draft[which] = cv.toDataURL()
        last = null
        render()
      },
      () => (last = null),
    )
  }
  render()
}
function home() {
  function care(i) {
    S.food = clamp(S.food + [19, -7, -4, -2][i], 0, 100)
    S.energy = clamp(S.energy + [1, 30, -8, 4][i], 0, 100)
    S.love = clamp(S.love + 2, 0, 100)
    act(['eat', 'sleep', 'happy', 'comfort'][i], [2250, 8000, 2800, 3300][i])
    eventLog(['一起吃嫩葉', '午後小睡', '一起玩耍', '靠在一起'][i])
    render()
  }
  function render() {
    app.innerHTML =
      scene('home') +
      bar() +
      at(
        51,
        66,
        `<div ${bind(() => act(S.pose || pick(['shy', 'happy', 'curious', 'flowers', 'heart'])))}>${pet()}</div>`,
        'width:min(36vh,45vw);cursor:pointer',
      ) +
      at(
        50,
        22,
        `<div class="status" style="padding:.5em 1em;text-align:center;min-width:min(340px,89vw)"><b>${esc(S.pet)} · ${S.food < 35 ? '想吃點葉子' : S.energy < 30 ? '好睏' : S.love > 30 ? '親近你' : '好奇'}</b><br>親密 ${S.love}　飽足 ${S.food}　精力 ${S.energy}</div>`,
      ) +
      S.decor
        .map((n, i) =>
          n
            ? at(
                [17, 83, 33][i],
                [49, 51, 80][i],
                btn(art(n - 1), () => act('curious'), 'furnishing', 'aria-label="看看擺設"'),
                'font-size:min(4vw,5vh)',
              )
            : '',
        )
        .join('') +
      `<div class="dock">${['餵食', '睡覺', '玩耍', '陪伴'].map((x, i) => btn(x, () => care(i))).join('')}${btn('換裝', () => go('studio'))}${btn('布置', shop)}${btn(art(3), photo, '', 'aria-label="拍照"')}</div>`
  }
  function shop() {
    modal(
      '小屋雜貨店 · ' + S.coins + ' 枚島幣',
      '<p>每件 2 枚，買下後可重複擺放。</p>' +
        [0, 1, 2]
          .map(
            (v, i) =>
              '<h3>' +
              ['床邊', '木凳', '地毯'][i] +
              '</h3>' +
              row(
                btn('收起', () => set(0, i)),
                ...[2, 4, 5, 7, 13, 14].map((n) =>
                  btn(
                    art(n - 1),
                    () => set(n, i),
                    '',
                    `aria-label="擺設 ${n}" aria-pressed="${S.decor[i] == n}"`,
                  ),
                ),
              ),
          )
          .join(''),
    )
    function set(n, i) {
      if (n && !S.owned.includes(n)) {
        if (S.coins < 2) return msg('去遊樂森林賺島幣吧')
        S.coins -= 2
        S.owned.push(n)
      }
      S.decor[i] = n
      save()
      render()
      shop()
    }
  }
  render()
}
async function rack(draft, render) {
  let looks = await hanging.read(member)
  function show() {
    modal(
      '我的衣架',
      '<p>' +
        (member ? '帳號同步' : '只存在這個瀏覽器') +
        ' · 保存毛色、上衣、頭飾、配件和動作。手繪圖層留在角色身上。</p><label>造型名稱 <input id="racklabel" maxlength="16" placeholder="這套叫什麼？"></label><div class="rack">' +
        Array.from({ length: 6 }, (_, i) => {
          let n = i + 1,
            item = looks[n]
          return (
            '<div><b>' +
            n +
            '　' +
            esc(item?.label || '空衣架') +
            '</b>' +
            (item
              ? pet('still', item) +
                btn('試穿', () => {
                  for (let k in garments) draft[k] = item[k]
                  draft.pose = item.pose
                  closePanel()
                  render()
                }) +
                btn('移除', async () => {
                  if (confirm('移除這套搭配？')) {
                    looks = await hanging.change(member, 'remove', { slot: n })
                    show()
                  }
                })
              : '') +
            btn(item ? '覆蓋' : '掛上', async () => {
              if (item && !confirm('要覆蓋這套搭配嗎？')) return
              looks = await hanging.change(member, 'keep', {
                ...hanging.pick(draft),
                slot: n,
                label: $('#racklabel').value.trim() || garments.shirt[draft.shirt],
              })
              show()
            }) +
            '</div>'
          )
        }).join('') +
        '</div>',
      'wide',
    )
  }
  show()
}
