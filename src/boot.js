const routes = {
  coin: intro,
  welcome,
  login,
  island,
  studio,
  home,
  discovery,

  post,
  sea,
  journal,
  play,
  about,
  solo,
  network,
}
async function boot() {
  let loaded = 0
  document.documentElement.style.setProperty('--bits', 'url(' + A.icons + ')')
  document.documentElement.style.setProperty('--wheel', 'url(' + A.post_wheel + ')')
  document.documentElement.style.setProperty('--atlas', 'url(' + A.icons + ')')
  document.body.classList.toggle('reduce', reduce)
  let style = document.createElement('style')
  style.textContent = '.landscape,.canopy{background-image:url(' + A.island + ')}'
  document.head.append(style)
  const images = Object.keys(A).filter((x) => isNaN(x))
  await Promise.all(
    images.map(async (key) => {
      let i = new Image()
      i.src = A[key]
      await i.decode()
      $('#load circle').style.strokeDashoffset = 346 * (1 - ++loaded / images.length)
    }),
  )
  if (/^https?:/.test(location.protocol))
    try {
      let r = await fetch('/api', { signal: AbortSignal.timeout(2400) }),
        j = await r.json()
      online = j.online

      if (j.state) {
        member = true
        S = { ...fresh(), ...j.state }
      }
    } catch {}
  if (/^#radio=[A-Za-z0-9_-]{11}$/.test(location.hash)) {
    if (!member) S = { ...fresh(), ...guest() }
    current = 'network'
    network(9, location.hash.slice(7))
  } else if (location.hash === '#friends') {
    if (!member) S = { ...fresh(), ...guest() }
    current = 'play'
    play(1)
  } else if (location.hash === '#fieldbook') {
    current = 'discovery'
    qEntry()
  } else if (location.hash === '#login') {
    current = 'login'
    login()
  } else if (location.hash === '#studio') {
    if (!member) S = { ...fresh(), ...guest() }
    if (!S.name) S.name = '旅人'
    current = 'studio'
    studio()
  } else if (
    location.hash === '#play' ||
    (!location.hash &&
      location.protocol === 'file:' &&
      /Quokka-Island-(Play|Coop)\.html$/.test(location.pathname))
  ) {
    if (!member) S = { ...fresh(), ...guest() }
    if (!S.name) S.name = '旅人'
    current = 'play'
    play()
  } else if (location.hash !== '#welcome') {
    current = 'coin'
    intro()
  } else {
    current = 'welcome'
    welcome()
  }
  nature()
  requestAnimationFrame(frame)
  $('#load').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], {
    duration: reduce ? 10 : 600,
    easing: 'ease-in-out',
    fill: 'forwards',
  }).onfinish = () => $('#load')?.remove()
}
boot().catch((e) => {
  $('#load').textContent = '素材載入失敗 ' + e.message
  console.error(e)
})
