function intro() {
  let toss = async (e, b) => {
    let front = crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 0
    $('.welcome').innerHTML = '<h2>聽，海風停了…</h2>'
    $('.coin').style.setProperty('--spin', front ? '1800deg' : '1980deg')
    $('.coin').classList.add('flip')
    fx(900, 0.55)
    later(
      () => {
        if (front) go('welcome')
        else {
          app.innerHTML =
            '<div id="load"><div style="font-size:1.4rem">反面。小船正繞回碼頭…</div><small>稍等一下，旅人。</small></div>'
          later(() => go('welcome'), 2300)
        }
      },
      reduce ? 250 : 1900,
    )
  }
  app.innerHTML =
    scene('cover') +
    '<img alt="Quokka Island" class="logo" src="' +
    A.logo +
    '"><div class="coinbox"><div class="coin"><div>' +
    pet('heart', { shirt: 2, hat: 4, fur: 2 }) +
    '</div><div class="reverse">' +
    art(4) +
    '</div></div></div><div class="welcome"><h2>要賭賭看今天的運氣嗎？</h2>' +
    btn('投擲硬幣', toss, 'dark') +
    btn('不賭，直接登島', () => {
      $('.welcome').innerHTML = btn('Let’s Go　→', () => go('welcome'), 'dark')
    }) +
    '<small>正面登島　·　反面繞島再登岸</small></div>'
}
function welcome() {
  let out = false
  function reveal() {
    if (out) {
      act('happy')
      return
    }
    out = true
    $('.bush').classList.add('open')
    $('#wild').classList.add('out')
    act('shock', 620)
    $('#wild').style.bottom = innerWidth < innerHeight ? '47%' : '32%'
    $('#wild').style.left = innerWidth < innerHeight ? '53%' : '63%'
    later(() => act('walk', 1250), 480)
    later(() => act('flowers', 3800), 1750)
  }
  app.innerHTML =
    scene('cover') +
    '<img class="logo" alt="Quokka Island" src="' +
    A.logo +
    '"><div class="welcome">' +
    btn(
      member || guest().created ? '繼續旅行' : '開始旅行',
      () => (member ? enter(S) : guest().created ? enter(guest()) : go('login')),
      'dark',
    ) +
    btn('自然觀察所', qEntry, 'qLaunch') +
    btn('登島方式', () => go('login')) +
    btn('遊樂森林', () => {
      if (!member) S = { ...fresh(), ...guest() }
      if (!S.name) S.name = '旅人'
      go('play')
    }) +
    btn('關於這座島', () => go('about')) +
    '</div><div id="wild" ' +
    bind(reveal) +
    '>' +
    pet() +
    '</div><button class="bush" aria-label="撥開草叢" ' +
    bind(reveal) +
    '>' +
    foliage() +
    '</button>'
  tick = (t) => {
    if (!reduce)
      $('.scene').style.transform = `scale(1.025) translate(${look[0] * -0.5}%,${look[1] * -0.45}%)`
  }
}
function login() {
  app.innerHTML =
    scene('cover') +
    '<div class="page">' +
    panel(
      '我可以怎麼稱呼你呢？',
      `<label>旅行暱稱　<input maxlength="12" id="name" placeholder="旅人的名字" value="${esc(guest().name)}"></label><p>${btn(
        '以遊客登島',
        async () => {
          let name = $('#name').value.trim()
          if (!name) return msg('先留下暱稱吧')
          if (member) {
            await saving
            await api('logout')
            member = false
          }
          enter({ ...guest(), name })
        },
        'dark',
      )}</p><small>遊客資料存放於此瀏覽器，請勿在共用電腦留下私密內容。</small><hr>${
        online
          ? '<label>帳號　<input id="account" autocomplete="username" placeholder="3–28 位英數或底線"></label><label>密碼　<input id="pwd" autocomplete="current-password" type="password" placeholder="至少 10 字"></label>' +
            row(
              btn('註冊', () => auth('register')),
              btn('登入', () => auth('login')),
            )
          : '<p>目前未連上伺服器，請確認網路。</p>'+btn('重新連線',()=>{location.hash='login';location.reload()})
      }`,
      '',
      () => go('welcome'),
    ) +
    '</div>'
  async function auth(op) {
    let name = $('#account').value,
      pwd = $('#pwd').value,
      nick = $('#name').value.trim()
    if (op == 'register' && !nick) return msg('請先填旅行暱稱')
    try {
      await saving
      let res = await api(op, { name, pwd })
      member = true
      enter({ name: nick || name, ...res.state })
    } catch (e) {
      msg(e.message)
    }
  }
}
