const moods = [
    '今天很開心',
    '有點疲憊',
    '有件事很在意',
    '覺得自己不夠好',
    '好像有點孤單',
    '有想念的人',
    '有想感謝的人',
    '說不上來',
  ],
  kinds = ['寫給自己', '寫給未來', '寫給陌生人', '寫給 Quokka'],
  papers = ['橫線紙', '素描紙', '方格紙'],
  reactions = ['給你一個擁抱。', '我也曾經有過這種感覺。', '謝謝你願意分享。', '今天辛苦了。']
function post() {
  app.innerHTML =
    scene('post') +
    bar() +
    at(
      22,
      63,
      '<div ' + bind(() => act('comfort')) + '>' + pet('post', { ...S, hat: 1 }) + '</div>',
      'width:min(36vh,36vw)',
    ) +
    `<div class="dock">${btn(art(2) + ' 寫信', writeLetter, 'dark')}${btn(art(14) + ' 收信匣', mailbox)}${btn(art(5) + ' 海岸', () => go('sea'))}</div>`
}
function writeLetter() {
  modal(
    '海邊郵局',
    `<div class="row"><select id="kind" aria-label="收信人">${opts(kinds)}</select><select id="mood" aria-label="心情">${opts(moods)}</select><select id="paper" aria-label="信紙">${opts(papers)}</select></div><label>心情色 <input type="color" id="tone" value="#e68d74"></label><p id="privacy"></p><textarea aria-label="信件" placeholder="今天，想留下什麼？" maxlength="1200"></textarea><p><small>${member ? '預設私人保存。公開信及回覆將由管理員審核。' : '遊客信件只存在本機，請勿填入敏感資料。'}</small></p>${btn('摺起信紙', fold, 'dark')}`,
  )
  $('#kind').onchange = () => {
    let k = +$('#kind').value
    $('#privacy').innerHTML =
      k == 1
        ? '<label>開信日期 <input type="date" id="opens" min="' + day() + '"></label>'
        : k == 2
          ? member
            ? '<label><input type="checkbox" id="public"> 匿名公開，請勿寫入個資</label><label><input type="checkbox" id="reply"> 允許回覆</label>'
            : '請登入伺服器帳號才能匿名寄信。'
          : '只有自己能讀到這封信。'
  }
  $('#kind').onchange()
  $('#paper').onchange = (e) =>
    ($('textarea').style.background = [
      '',
      'white',
      'repeating-linear-gradient(90deg,transparent 0 21px,#ddd 21px 22px),repeating-linear-gradient(transparent 0 21px,#ddd 21px 22px)',
    ][+e.target.value])
  function fold() {
    let d = {
      color: $('#tone').value,
      kind: +$('#kind').value,
      text: $('textarea').value.trim(),
      mood: moods[$('#mood').value],
      paper: papers[$('#paper').value],
      public: !!$('#public')?.checked,
      reply: !!$('#reply')?.checked,
      opens: $('#opens')?.value || day(),
      date: day(),
    }
    if (!d.text) return msg('先寫幾個字吧')
    if (d.kind == 1 && d.opens <= day()) return msg('選一個未來的日子')
    if (d.kind == 2 && !d.public) return msg('寄給陌生人需要帳號並勾選匿名公開')
    let stage = 0
    function wrap() {
      modal(
        ['蓋上蠟封', '貼上郵票', '投入郵筒'][stage],
        `<div id="envelope" class="env fold${stage}">${stage > 0 ? '<b>島</b>' : ''}${stage > 1 ? art(15) : ''}</div><p>${stage ? '' : '將印章拖到信封上，或點一下印章。'}</p>${btn([`<b>島</b>　蠟封`, art(15) + ' 郵票', art(14) + ' 寄出'][stage], next, '', 'id="seal"')}`,
      )
      if (!stage) {
        let x, y
        drag(
          $('#seal'),
          (e) => ($('#seal').style.translate = `${e.clientX - x}px ${e.clientY - y}px`),
          (e) => {
            $('#seal').style.translate = ''
            let r = $('#envelope').getBoundingClientRect()
            if (e.clientY < r.bottom && e.clientY > r.top && e.clientX >= r.left && e.clientX <= r.right)
              next()
          },
          (e) => ([x, y] = point(e)),
        )
      }
    }
    async function next() {
      if (stage < 2) {
        stage++
        fx(170, 0.21)
        wrap()
        return
      }
      let env = $('#envelope')
      if (!reduce)
        await env.animate(
          [
            { transform: 'none' },
            { transform: 'translate(0,-14px) rotate(-5deg)' },
            { transform: 'translate(10vw,12vh) rotate(9deg) scale(.4)', opacity: 0 },
          ],
          430,
        ).finished
      if (current !== 'post' || !env.isConnected) return
      if (member) await api('send', d)
      else S.mail.unshift({ ...d, id: Date.now(), status: 'private' })
      S.moods[day()] = d.mood
      eventLog(kinds[d.kind])
      act('interact')
      if (d.public) {
        S.coins++
        save()
      }
      modal(
        '郵袋裡多了一封信',
        art(2) +
          '<p>' +
          (d.kind == 3
            ? esc(S.pet) +
              ' 說：「' +
              [
                '好想聽你再多說一點，今天哪一刻最開心？',
                '先靠著我坐一下，其他事晚點再說。',
                '那件事一定在你心裡待了好一陣子吧。',
                '今天就算沒有做到，也可以先休息。',
                '我在這裡。要一起去海邊坐坐嗎？',
                '想念的時候，也可以把回憶寫下來。',
                '希望那份心意有一天能傳到對方身邊。',
                '還找不到名字的感覺，也可以先留在這裡。',
              ][moods.indexOf(d.mood)] +
              '」'
            : d.public
              ? '已送交審核，通過後會漂向海岸。'
              : '已收好。你可以在手帳裡找到它。') +
          '</p>' +
          btn('收信匣', mailbox),
      )
    }
    wrap()
  }
}
const readable = (l) => !!l.text && l.opens <= day()
async function mailbox() {
  await inbox()
  modal(
    '我的信件',
    `<p>${btn('匯出可讀信件', () => dl('letters.json', JSON.stringify({ mail: S.mail.filter(readable), stars: S.stars }, null, 2)))}</p>` +
      (S.mail
        .map(
          (l) =>
            `<hr><small><span style="color:${/^#[a-f0-9]{6}$/i.test(l.color) ? l.color : '#967051'}">●</span> ${esc(l.date)} · ${kinds[l.kind]} · ${esc(l.mood)}　${{ pending: '審核中', private: '私人', ok: '已公開', rejected: '未通過', reported: '暫停公開' }[l.status]}</small><p>${readable(l) ? esc(l.text) : '封存至 ' + esc(l.opens)}</p>${btn(
              '刪除',
              () =>
                modal(
                  '確定刪除信件與回覆？',
                  row(
                    btn('取消', mailbox),
                    btn('刪除信件', async () => {
                      if (member) await api('delete', { id: l.id })
                      S.mail = S.mail.filter((x) => x.id !== l.id)
                      save()
                      mailbox()
                    }),
                  ),
                ),
            )}`,
        )
        .join('') || '信箱裡還沒有信件。'),
  )
}
function safety(id, star = false) {
  return row(
    ...['檢舉', '封鎖作者'].map((x, i) =>
      btn(x, async () => {
        await api(i ? 'block' : 'report', { id, star })
        closePanel()
        msg(i ? '已封鎖' : '已送交審核')
        if (current == 'sea') sea()
      }),
    ),
  )
}
function sea() {
  app.innerHTML =
    scene('sea') +
    bar() +
    at(15, 77, '<div ' + bind(() => act('comfort')) + '>' + pet('sit') + '</div>', 'width:min(26vh,36vw)') +
    [25, 49, 70, 88]
      .map((x, i) =>
        at(
          x,
          [42, 60, 48, 68][i],
          btn(art(5), bottle, 'bottle', 'aria-label="撿漂流瓶"'),
          `animation:bob ${3 + i * 0.6}s ${-i}s infinite alternate`,
        ),
      )
      .join('') +
    '<div id="sky"></div><div class="dock">' +
    btn('我的星空', stars) +
    btn('去寫信', () => go('post')) +
    '</div>'
  inbox()
    .then(() => {
      if ($('#sky'))
        $('#sky').innerHTML = S.stars
          .map((s, i) =>
            at(
              12 + ((i * 31) % 76),
              19 + ((i * 13) % 28),
              btn('✦', () => readStar(s), 'star', 'aria-label="打開回覆"'),
            ),
          )
          .join('')
    })
    .catch((e) => msg(e.message))
}
function readStar(s) {
  modal('回信的星星', '<p>' + esc(s.text) + '</p>' + safety(s.id, true))
}
async function stars() {
  await inbox()
  modal(
    '我的星空',
    S.stars.length
      ? row(...S.stars.map((s, i) => btn('✦ ' + (i + 1), () => readStar(s))))
      : '收到的每一則回覆，都會在這裡亮成一顆星星。',
  )
}
async function bottle(e, b) {
  if (b && !reduce) {
    const token = b.querySelector('.ico') || b
    await token.animate(
      [
        { scale: 1 },
        { scale: 1.7, translate: '0 -34px', rotate: '-12deg' },
        { scale: 0.85, translate: '0 -5px', rotate: '6deg' },
        { scale: 1 },
      ],
      470,
    ).finished
    if (!b.isConnected) return
  }
  let m = member ? await api('bottle') : {}
  if (current !== 'sea') return
  if (!m.id)
    return modal(
      '島上的來信',
      '<p>「有時候，我也想躲到燈塔後面，聽一會兒海浪。」</p><small>小島故事 · ' +
        (member ? '暫時沒有新的公開信' : '登入帳號可讀取其他旅人的匿名信') +
        '</small><p>' +
        btn('回郵局', () => go('post')) +
        '</p>',
    )
  async function reply(text) {
    if (!text.trim()) return msg('寫些什麼吧')
    await api('reply', { text, id: m.id })
    S.coins++
    save()
    closePanel()
    msg('回覆已送交審核')
  }
  modal(
    '海上拾起的信 · ' + esc(m.mood),
    '<p>' +
      esc(m.text) +
      '</p>' +
      (m.reply
        ? row(...reactions.map((t) => btn(t, () => reply(t)))) +
          '<textarea maxlength="600" placeholder="我想寫一封信給你…"></textarea>' +
          btn('寄回信', () => reply($('textarea').value))
        : '對方選擇不接受回覆') +
      '<hr>' +
      safety(m.id),
  )
}
