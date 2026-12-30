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
  const cover=new Image()
  cover.src=A.cover
  $('#load circle').style.strokeDashoffset=140
  if (/^https?:/.test(location.protocol)){
    for(let attempt=0;attempt<2;attempt++){
      const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),5000)
      try{
        const r=await fetch('/api',{signal:ctl.signal}), j=await r.json()
        if(!r.ok || !j.online)throw Error()
        online=true
        if(j.account){member=true;S={...fresh(),...j.state}}
        break
      }catch{}finally{clearTimeout(timer)}
    }
  }
  await Promise.race([cover.decode?.().catch(()=>{}),new Promise(r=>setTimeout(r,1300))])
  $('#load circle').style.strokeDashoffset=0
  if(location.hash==='#island' && member && S.created){
    current='island';island()
  } else   if (/^#radio=[A-Za-z0-9_-]{11}$/.test(location.hash)) {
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
  const retry=document.createElement('button');retry.textContent='重新載入';retry.onclick=()=>location.reload();$('#load').append(retry);console.error(e)
})
