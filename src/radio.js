// Pass only the video identifier to the room. Do not share tracking tokens.
function videoCode(text) {
  const raw = String(text ?? '').trim()
  const valid = (id) => (/^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null)
  if (valid(raw)) return raw
  let s = raw.match(/https?:\/\/[^\s<>"「」]+/i)?.[0] || raw
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s)
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || u.port) return null
    const host = u.hostname.toLowerCase().replace(/^www\./, '')
    const [kind, next] = u.pathname.split('/').filter(Boolean)
    if (host === 'youtu.be') return valid(kind)
    if (!['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host))
      return null
    if (['live', 'shorts', 'embed', 'v'].includes(kind)) return valid(next)
    if (kind === 'watch') return valid(u.searchParams.get('v'))
  } catch {}
  return null
}
let ytRequest
function loadYT() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (ytRequest) return ytRequest
  ytRequest = new Promise((ok, fail) => {
    const tag = document.createElement('script')
    window.onYouTubeIframeAPIReady = () => ok(window.YT)
    tag.src = 'https://www.youtube.com/iframe_api'
    tag.onerror = () => {
      ytRequest = null
      tag.remove()
      fail(Error('API'))
    }
    document.head.append(tag)
  })
  return ytRequest
}
function radioRoom({ field, send, net, stat, initial }) {
  const local = location.protocol === 'file:'
  field.parentElement.classList.add('radioBoard')
  field.innerHTML = panel(
    '心情音樂站',
    `<form id="tuneIn"><label for="video">貼上 YouTube 影片網址</label>
 <div class="radioBar"><input type="text" inputmode="url" autocomplete="off" maxlength="4096" id="video" placeholder="youtube.com/watch?v=…"><button type="submit" id="loadSong">${local ? '確認連結' : net ? '播放並分享' : '播放'}</button></div></form>
 <button type="button" id="tryYT">用公開短片測試播放</button><div id="shareOffer"></div><div id="movie"></div>
 <p role="status" id="radioNote"></p><div id="radioActions"></div>`,
    'wide',
    null,
  )
  const video = $('#video'),
    movie = $('#movie'),
    note = $('#radioNote'),
    actions = $('#radioActions'),
    offer = $('#shareOffer')
  let token = 0,
    player,
    timer
  const tell = (s) => (note.textContent = s)
  function stop() {
    ++token
    clearTimeout(timer)
    try {
      player?.destroy()
    } catch {}
    player = null
    movie.replaceChildren()
    actions.replaceChildren()
  }
  clean.push(stop)
  function status() {
    stat(net ? '房內共享 · 各自按播放' : '自己聽')
  }
  status()
  tell(
    local
      ? '單檔版請用 YouTube 開啟。要在島上播放，請先啟動 start.bat。'
      : '支援一般影片、短網址、Shorts、直播及 YouTube Music 的單支影片。',
  )
  function show(id, standard = false) {
    if (!/^[\w-]{11}$/.test(id)) return
    stop()
    const seq = token
    $('#tryYT').hidden = true
    offer.replaceChildren()
    const link = (name, href) => {
      const a = document.createElement('a')
      a.textContent = name
      a.href = href
      a.target = '_blank'
      a.rel = 'noopener'
      actions.append(a)
    }
    if (local) {
      tell('網址有效。要站內播放，先執行專案內的 start.bat，再按「用本機後端播放」。')
      link('用本機後端播放', 'http://127.0.0.1:8000/#radio=' + id)
    }
    link('在 YouTube 開啟 ↗', 'https://www.youtube.com/watch?v=' + id)
    if (local) return
    actions.insertAdjacentHTML(
      'beforeend',
      btn('重新載入', () => show(id, standard)) +
        btn(standard ? '改用隱私增強版' : '改用標準播放器', () => show(id, !standard)),
    )
    const frame = document.createElement('iframe')
    frame.title = 'YouTube 影片'
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
    frame.allowFullscreen = true
    frame.referrerPolicy = 'strict-origin-when-cross-origin'
    frame.src =
      (standard ? 'https://www.youtube.com/embed/' : 'https://www.youtube-nocookie.com/embed/') +
      id +
      '?' +
      new URLSearchParams({
        origin: location.origin,
        enablejsapi: 1,
        autoplay: 1,
        playsinline: 1,
        controls: 1,
        rel: 0,
        hl: 'zh-TW',
      })
    movie.append(frame)
    tell('正在連線到 YouTube…')
    function report(s) {
      if (seq !== token) return
      clearTimeout(timer)
      tell(s)
    }
    timer = setTimeout(() => report('載入較久，請點影片內的播放鍵，或在 YouTube 開啟。'), 15000)
    loadYT()
      .then((YT) => {
        if (seq !== token || !frame.isConnected) return
        player = new YT.Player(frame, {
          events: {
            onReady: () => {
              if (seq !== token) return
              report('播放器已就緒。若沒有自動開始，請點影片內的播放鍵。')
              timer = setTimeout(() => {
                if (seq === token && player?.getPlayerState?.() !== 1)
                  tell(
                    '還沒開始播放。請點影片內的播放鍵，或切換播放器。若一直停在 0 秒，請確認網路允許 YouTube 影片串流。',
                  )
              }, 12000)
            },
            onAutoplayBlocked: () => report('瀏覽器暫停了自動播放，請點影片內的播放鍵。'),
            onStateChange: (e) => {
              if (seq !== token) return
              if (e.data === 1) {
                report('正在確認播放進度…')
                const start = e.target.getCurrentTime()
                let tries = 0
                function progress() {
                  if (seq !== token) return
                  const at = e.target.getCurrentTime()
                  if (at > start + 0.3) return report('播放中 · 已確認影片時間向前推進。')
                  if (++tries >= 10) return report('播放時間沒有前進。請切換播放器或在 YouTube 開啟。')
                  timer = setTimeout(progress, 1000)
                }
                timer = setTimeout(progress, 1100)
              } else if (e.data === 3) {
                report('影片緩衝中…')
                timer = setTimeout(() => report('影片仍在緩衝，請切換播放器或在 YouTube 開啟。'), 15000)
              } else if (e.data === 2) report('已暫停')
              else if (e.data === 0) report('已播完')
            },
            onError: (e) => {
              let text = {
                2: '影片代碼有誤',
                5: '瀏覽器無法播放這種影片',
                100: '影片已移除或設為私人',
                101: '影片擁有者不允許嵌入',
                150: '影片擁有者不允許嵌入',
                153: 'YouTube 沒有收到網站來源，請從後端網址開啟並確認瀏覽器允許傳送來源',
              }
              report(
                (text[e.data] || '目前無法在站內播放') + '（' + e.data + '）。可以改用下方 YouTube 連結。',
              )
            },
          },
        })
      })
      .catch(() => report('無法取得播放狀態。請點影片內的播放鍵或改用原站。'))
  }
  $('#tuneIn').onsubmit = (e) => {
    e.preventDefault()
    let id = videoCode(video.value)
    if (!id) {
      stop()
      $('#tryYT').hidden = false
      tell('找不到影片代碼。請複製單支影片的分享網址，不能只貼頻道或播放清單。')
      video.focus()
      return
    }
    show(id)
    if (net) send({ id })
  }
  $('#tryYT').onclick = () => {
    video.value = 'https://youtu.be/jNQXAC9IVRw'
    show('jNQXAC9IVRw')
  }
  if (initial) {
    video.value = 'https://youtu.be/' + initial
    show(initial)
  }
  return (m) => {
    status()
    if (m.left != null) offer.replaceChildren()
    if (typeof m.p?.id !== 'string' || !/^[\w-]{11}$/.test(m.p.id)) return
    let id = m.p.id
    offer.innerHTML = btn('播放朋友分享的影片', () => {
      video.value = 'https://youtu.be/' + id
      show(id)
    })
  }
}
