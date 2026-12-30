const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  app = $('#app'),
  layer = $('#layer'),
  sin = Math.sin,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  day = () => new Date(Date.now() + 28800000).toISOString().slice(0, 10),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (x) => '&#' + x.charCodeAt(0) + ';')
function fresh() {
  return {
    name: '',
    pet: '小芽',
    fur: 0,
    shirt: 9,
    hat: 10,
    accessory: 0,
    food: 72,
    energy: 80,
    love: 5,
    first: day(),
    last: day(),
    days: 1,
    places: [],
    log: [],
    pics: [],
    stars: [],
    mail: [],

    games: {},
    finds: [],
    stickers: [],
    decor: [0, 0, 0],
    moods: {},
    coins: 3,
    owned: [],
  }
}
let S = fresh(),
  online = false,
  member = false,
  saving = Promise.resolve()
async function api(op, d) {
  let r = await fetch('/api/' + op, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(d || {}),
    keepalive: false,
  })
  let j = await r.json()
  if (!r.ok) throw Error(j.detail || '連線失敗')
  return j
}
function save() {
  if (member) {
    let data = structuredClone({ ...S, mail: [], stars: [] })
    let task = saving.then(() => api('save', data))
    saving = task.catch((e) => msg('未存入伺服器 · ' + e.message))
    return task
  } else
    try {
      localStorage.setItem('qi.guest', JSON.stringify(S))
    } catch {
      msg('裝置空間不足，請先匯出相簿')
      return false
    }
}
function eventLog(str) {
  S.log.unshift(day() + '　' + str)
  S.log.length = Math.min(S.log.length, 80)
  save()
}
function reward(key, score = 1) {
  S.games[key] = Math.max(S.games[key] || 0, score)

  S.coins += 2
  S.love = Math.min(100, S.love + 1)
  eventLog('完成「' + key + '」 · ' + score)
  msg('獲得兩枚島幣')
}
async function inbox() {
  let target = S
  if (member) Object.assign(target, await api('mail'))
}
function enter(data) {
  S = { ...fresh(), ...data }
  let away = Math.floor((Date.parse(day()) - Date.parse(S.last)) / 86400000)
  if (away > 0) {
    S.days++
    S.last = day()
    S.love = Math.max(0, S.love - Math.floor(away / 3))
    S.food = Math.max(20, S.food - away * 5)
  }
  if (!S.name) go('login')
  else {
    go(S.created ? 'island' : 'studio')
    save()
    if (away > 1)
      setTimeout(() => {
        act('happy', 3200)
        msg(esc(S.pet) + ' 跑來接你了！')
      }, 540)
  }
}
function dl(name, data, type = 'application/json') {
  let a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([data], { type }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
function guest() {
  let g
  try {
    g = JSON.parse(localStorage.getItem('qi.guest'))
  } catch {}
  return g || {}
}
let sound = false,
  ac
function fx(freq = 380, len = 0.08) {
  if (!sound) return
  ac ??= new AudioContext()
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime
  o.frequency.value = freq
  o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + len)
  g.gain.value = 0.055
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g)
  g.connect(ac.destination)
  o.start()
  o.stop(t + len)
}
