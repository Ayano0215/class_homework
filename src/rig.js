let action = '',
  startAct = 0,
  duration = 0,
  look = [0, 0],
  lastMove = 0
const outfits = new Map()
let nextOutfit = 0
function pet(mode = '', p = S, extra = '') {
  let id = ++nextOutfit
  outfits.set(id, {
    fur: p.fur,
    hat: p.hat,
    accessory: p.accessory,
    shirt: p.shirt,
    face: p.face,
    suit: p.suit,
    age: p.age,
  })
  if (id % 64 === 0) {
    let visible = new Set(all('.pet').map((e) => +e.dataset.costume))
    for (let k of outfits.keys()) if (k < id - 20 && !visible.has(k)) outfits.delete(k)
  }
  return `<div class="pet ${extra}" data-mode="${mode}" data-costume="${id}"><canvas class="cel" aria-label="短尾矮袋鼠" width="480" height="640"></canvas></div>`
}
function act(a, ms = 1500) {
  action = a
  duration = ms
  startAct = performance.now() / 1000
}
function animatePet(el, t) {
  let now = performance.now() / 1000,
    dt = Math.max(0.001, Math.min(0.1, now - (el.previous ?? now - 0.02))),
    m = el.dataset.mode
  let time = now - startAct,
    trigger = action && time < duration / 1000 && ['', 'post', 'sit'].includes(m)
  if (trigger) m = action
  if (!m && !reduce && now - lastMove > 45) m = 'sleep'
  else if (!m && !reduce && now - lastMove > 28) m = 'sleepy'
  else if (!m && !reduce && now - lastMove > 18) m = 'eat'
  if (!m) m = 'idle'
  if (el.last !== m || (trigger && el.actionAt !== startAct)) {
    el.modeSince = now
    el.actionAt = startAct
    el.last = m
    el.drawAt = -10
  }
  if (el.manual == null && !['run', 'walk', 'jump'].includes(m) && now - el.drawAt < (reduce ? 0.36 : 1 / 32))
    return
  el.drawAt = now
  el.previous = now
  let data = el.preview || outfits.get(+el.dataset.costume) || S
  let sec = now - el.modeSince,
    cycle = Q2.duration[m] || 3,
    u = (sec / cycle) % 1
  if (trigger && ['jump', 'land', 'shock', 'comfort', 'curious', 'shy', 'interact'].includes(m))
    u = clamp((time * 1000) / duration, 0, 1)
  if (!trigger && m === 'comfort') u = Math.min(1, sec / cycle)
  if (el.manual != null) {
    u = el.manual
    sec = u * cycle
  }
  const hold = reduce && !['run', 'walk'].includes(m) && el.manual == null
  if (hold || m === 'still') {
    sec = 0.36
    u = m === 'jump' ? 0.43 : 0.38
  }
  if (el.parentNode.id === 'tryout' && el.manual == null && $('#poseFrame')) $('#poseFrame').value = 100 * u
  let a = el.facing || 0,
    turn = Math.sin(a)
  let cv = el.querySelector('canvas')
  Q2.paint(cv, data, m, sec, {
    u,
    dt,
    state: hold || el.manual != null || m === 'still' ? null : (el.bones ??= {}),
    post: el.dataset.mode === 'post',
    flip: turn < -0.12,
    face: Math.abs(turn),
    back: Math.cos(a) < -0.51,
    side: Math.abs(turn) > 0.75,
    lookX: m === 'still' || hold ? 0 : look[0] * (turn < -0.12 ? -1 : 1),
    pitch: m === 'still' || hold ? 0 : look[1],
  })
}
function actionBook(draft) {
  let labels = Object.entries(Q2.actions)
  modal(
    '動作簿',
    `<div id="tryout" style="width:min(34vh,52vw);margin:3vh auto 0">${pet('idle', draft)}</div><p>選擇動作，看看衣服和手腳怎麼一起動。</p><select aria-label="動作" id="actChoice">${labels.map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('')}</select> ${btn(
      '轉身',
      () => {
        let el = $('#tryout .pet')
        el.facing = (el.facing || 0) + Math.PI / 2
        el.drawAt = -2
      },
    )}${btn(
      '停格',
      (_, b) => {
        let el = $('#tryout .pet')
        if (el.manual == null) {
          el.manual = ((performance.now() / 1000 - el.modeSince) / Q2.duration[el.dataset.mode]) % 1
          $('#poseFrame').value = el.manual * 100
          b.lastChild.textContent = '播放'
        } else {
          el.modeSince = performance.now() / 1000 - el.manual * Q2.duration[el.dataset.mode]
          el.manual = null
          b.lastChild.textContent = '停格'
        }
      },
      '',
      'id="hold"',
    )}<p><input type="range" id="poseFrame" aria-label="動作進度" min="0" max="100" style="width:80%"></p>`,
  )
  let el = $('#tryout .pet')
  if (Object.hasOwn(Q2.actions, draft.pose)) {
    el.dataset.mode = draft.pose
    $('#actChoice').value = draft.pose
  }
  $('#actChoice').onchange = (e) => {
    draft.pose = e.target.value
    el.dataset.mode = e.target.value
    el.manual = null
    $('#hold').lastChild.textContent = '停格'
  }
  $('#poseFrame').oninput = (e) => {
    el.manual = e.target.value / 100
    $('#hold').lastChild.textContent = '播放'
  }
}
