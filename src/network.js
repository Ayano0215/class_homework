function network(i, initial = '', joining = '') {
  const mode = ['carry', 'draw', 'race', 'ink', 'radio'][i - 5]
  app.innerHTML =
    scene('cover') +
    bar('play') +
    '<div class="page">' +
    panel(
      titles[i],
      art(gameIcons[i]) +
        `<p>${['一起把木箱搬到右邊。橙方 WASD ＋ F、青方方向鍵 ＋ Enter。靠近時按住攻擊，打退巡邏菇、打破木欄，繞過樹籬和泥地。木箱被撞三次就重來這一關。', '一人看題作畫，另一人輸入答案。', '2–6 人參賽。點畫面跨過路障，碰撞會減速。', '雙人第一人稱墨水戰。W / S 前後移動、A / D 轉向，空白鍵射擊。', '貼上 YouTube 影片連結。可自行觀看或分享至房間。'][i - 5]}</p>${online ? btn('建立房間',()=>start(true,'NEW'),'dark')+'<p>或約好同一組 5–12 位英數房號</p><label>房號 <input id="room" autocomplete="off" maxlength="12" placeholder="自訂房號"></label>'+btn('連線',()=>start(true)) : '<p>連機請啟動 start-lan.bat 再開啟伺服器網址。</p><a href="http://127.0.0.1:8000/#friends">開啟本機大廳</a>'}<hr>${btn(['同機雙人', '輪流畫猜', '個人練習', '練習對戰', '自己聽'][i - 5], () => start(false))}`,
      '',
      () => go('play', 1),
    ) +
    '</div>'
  if(joining)start(true,joining)
  else if (initial) start(false)
  function start(net,chosen) {
    let ws,
      slot = 0,
      peers = {},
      count = net ? 1 : 2,
      finished = false,
      send = () => {},
      recv = () => {},
      ready = false,
      room = net ? chosen || $('#room').value.trim().toUpperCase() : '單機',
      keys = {},
      canvas,
      c,
      field,
      hud,
      stat
    if (net && chosen!=="NEW" && !/^[A-Z0-9]{5,12}$/.test(room)) return msg('代碼限 5 到 12 位英數')
    app.innerHTML =
      scene('forest') +
      bar('play') +
      '<div class="board"><div id="hud"></div><div id="field"></div><div id="controls" class="row"></div></div>'
    hud = $('#hud')
    field = $('#field')
    stat = (t) => (hud.textContent = room + (net ? ' · ' + count + ' 人' : '') + '　' + t)
    function done(n, win = true) {
      if (finished) return
      finished = true
      tick = () => {}
      if (win) reward(titles[i], n)
      modal(
        win ? '挑戰成功' : '本局結束',
        '<p>' + esc(n) + '</p>' + btn('回到森林', () => go('play', 1)),
        '',
        () => go('play', 1),
      )
    }
    function input() {
      listen(window, 'keydown', (e) => {
        if (e.target.tagName === 'INPUT' || layer.children.length) return
        if (i === 5 && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Enter'].includes(e.code))
          e.preventDefault()
        keys[e.code] = true
      })
      listen(window, 'keyup', (e) => (keys[e.code] = false))
      listen(window, 'blur', () => (keys = {}))
    }
    function pad(items) {
      $('#controls').innerHTML = items.map(([k, v]) => btn(v, () => {}, '', `data-key="${k}"`)).join('')
      all('[data-key]').forEach((b) => {
        b.onpointerdown = (e) => {
          b.setPointerCapture(e.pointerId)
          b.classList.add('held')
          keys[b.dataset.key] = true
        }
        b.onpointerup =
          b.onpointercancel =
          b.onlostpointercapture =
            () => {
              b.classList.remove('held')
              keys[b.dataset.key] = false
            }
      })
    }
    function init() {
      ready = true
      if (i == 9) {
        recv = radioRoom({ field, send, net, stat, initial })
        return
      }
      field.innerHTML = '<canvas width="960" height="480"></canvas>'
      canvas = field.firstChild
      c = canvas.getContext('2d')
      if (i == 6) {
        let word = net ? '' : pick(['燈塔', '耳機', '信封', '草莓', '樹屋']),
          last,
          canDraw = slot === 0
        let ink = 0
        function clear() {
          c.clearRect(0, 0, 960, 480)
          last = null
        }
        function line(a, color = 0) {
          if (!Array.isArray(a) || a.length !== 4 || !a.every(Number.isFinite)) return
          c.save()
          if (color === 4) c.globalCompositeOperation = 'destination-out'
          c.strokeStyle = ['#462f22', '#c75340', '#21749c', '#609c45'][color] || '#462f22'
          c.lineWidth = color === 4 ? 42 : 7
          c.lineCap = 'round'
          c.beginPath()
          c.moveTo(a[0], a[1])
          c.lineTo(a[2], a[3])
          c.stroke()
          c.restore()
        }
        drag(
          canvas,
          (e) => {
            if (!canDraw || !word) return
            let r = canvas.getBoundingClientRect(),
              p = [((e.clientX - r.x) * 960) / r.width, ((e.clientY - r.y) * 480) / r.height]
            if (net && last && e.timeStamp - (canvas.ts || 0) < 16) return
            canvas.ts = e.timeStamp
            if (last) {
              let l = last.concat(p)
              line(l, ink)
              send({ line: l, ink })
            }
            last = p
          },
          () => (last = null),
          () => (last = null),
        )
        function guess() {
          stat('猜猜畫的是什麼')
          canDraw = false
          $('#controls').innerHTML =
            '<input id="guess" maxlength="28" placeholder="輸入答案">' +
            btn('猜題', () => {
              let v = $('#guess').value.trim()
              if (net) send({ guess: v })
              else if (v == word) done(1)
              else msg('再猜一次')
            })
          $('#guess').onkeydown = (e) => {
            if (e.key === 'Enter' && !e.isComposing) $('#controls button').click()
          }
        }
        if (slot === 1) guess()
        else {
          stat(net ? '等猜題的朋友加入' : '題目 · ' + word)
          $('#controls').innerHTML =
            ['棕', '紅', '藍', '綠', '橡皮擦']
              .map((name, k) =>
                btn(
                  name,
                  () => {
                    ink = k
                    all('[data-ink]').forEach((b, n) => b.classList.toggle('held', n === ink))
                  },
                  k ? '' : 'held',
                  'data-ink="' + k + '"',
                ),
              )
              .join('') +
            btn('清空', () => {
              clear()
              send({ clear: true })
            }) +
            (net ? '' : btn('藏起題目，換人猜', guess))
        }
        recv = (m) => {
          if (m.left != null) {
            word = ''
            clear()
            stat('等待朋友重新加入')
          }
          if (m.clear) clear()
          if (m.line) line(m.line, m.ink)
          if (m.word) {
            clear()
            word = m.word
            stat(slot ? '請猜題' : '題目 · ' + word)
          }
          if (m.guess) msg('猜測 · ' + m.guess)
          if (m.win) done(1)
        }
        return
      }
      input()
      let img = new Image()
      img.src = A.icons
      function icon(no, x, y, w) {
        let a = img.width / 4
        if (!a) return
        c.drawImage(img, (no % 4) * a, Math.floor(no / 4) * a, a, a, x - w / 2, y - w / 2, w, w)
      }
      let last = 0
      function sync(t, p) {
        if (t - last > 0.047) {
          send({ ...p, look: { fur: S.fur, hat: S.hat, accessory: S.accessory, shirt: S.shirt } })
          last = t
        }
      }
      if (i == 5) {
        recv = carryGame({
          canvas,
          c,
          field,
          net,
          slot,
          count: () => count,
          keys: () => keys,
          pad,
          stat,
          done,
          sync,
          send,
        })
      } else if (i == 7) {
        if (!net) peers[1] = { x: 0, y: 0, look: { fur: 2, hat: 6, shirt: 3 } }
        let track = new Image()
        track.src = A.forest
        let x = 0,
          y = 0,
          v = 0,
          delay = 0,
          started = false,
          slow = 0
        function jump() {
          if (started && delay <= 0 && !y) v = 558
        }
        canvas.onpointerdown = jump
        onKey = (e) => {
          if (e.code == 'Space') jump()
        }
        recv = (m) => {
          if (m.count && !started && m.left === 0) {
            done('房主已離開，請重新開房', false)
            return
          }
          if (m.p?.start && m.peer === 0 && !started) {
            started = true
            delay = 2
          }
          if (Number.isFinite(m.p?.x) && Number.isFinite(m.p.y)) peers[m.peer] = m.p
          if (m.left != null && count < 2 && started) done('對手離開了，回森林重新配對吧', false)
          if (m.p?.end) done('旅人 ' + (m.peer + 1) + ' 抵達終點', false)
        }
        if (slot === 0)
          $('#controls').innerHTML = btn('起跑', () => {
            if (started) return jump()
            if (count < 2) return msg('等待對手')
            if (!started) {
              send({ start: true })
              started = true
              delay = 2
            }
          })
        tick = (t, dt) => {
          if (started && $('#controls button')?.textContent !== '跳躍')
            $('#controls').innerHTML = btn('跳躍', jump)
          if (!$('#controls button')) $('#controls').innerHTML = btn('跳躍', jump)
          if (!started) {
            if (track.naturalWidth) c.drawImage(track, 0, 0, 960, 480)
            return stat('等待起跑')
          }
          if (delay > 0) {
            delay -= dt
            return stat('倒數 ' + Math.ceil(delay))
          }
          c.fillStyle = '#cbebe1'
          c.fillRect(0, 0, 960, 480)
          if (track.naturalWidth) c.drawImage(track, 0, 0, 960, 480)
          c.fillStyle = '#e8b470'
          c.fillRect(0, 393, 960, 87)
          c.fillStyle = '#ae7248'
          c.fillRect(0, 398, 960, 6)
          v -= dt * 1380
          y = Math.max(0, y + dt * v)
          x += dt * (slow > 0 ? 103 : 289)
          slow -= dt
          for (let j = 1; j <= 10; j++) {
            let dx = j * 530 + sin(j) * 80 - x
            if (dx > -100 && dx < 900) {
              let hx = dx + 160
              c.fillStyle = '#70462e'
              c.fillRect(hx - 22, 357, 9, 38)
              c.fillRect(hx + 13, 357, 9, 38)
              c.fillRect(hx - 30, 347, 60, 21)
              c.fillStyle = '#fdce8e'
              c.fillRect(hx - 27, 350, 54, 15)
              c.fillStyle = '#cb5738'
              for (let u = -22; u < 25; u += 18) c.fillRect(hx + u, 350, 9, 15)
            }
            if (Math.abs(dx) < 32 && y < 41) slow = 0.42
          }
          if (!net) {
            let npc = peers[1]
            npc.x += dt * 258
            let gap = Math.min(
              ...Array.from({ length: 10 }, (_, j) => Math.abs((j + 1) * 530 + sin(j + 1) * 80 - npc.x)),
            )
            npc.y = Math.max(0, 85 - (gap * gap) / 114)
            if (npc.x >= 5800) return done('小夥伴先到了！靠近路障再起跳。', false)
          }
          let lane = 0
          for (let p of Object.values(peers)) {
            let floor = 302 - lane++ * 40
            c.fillStyle = '#dfbf86'
            c.fillRect(0, floor - 6, 960, 10)
            c.fillStyle = '#764d38'
            for (let j = 1; j <= 10; j++) {
              let hx = j * 530 + sin(j) * 80 - x + 160
              c.fillRect(hx - 14, floor - 17, 6, 17)
              c.fillRect(hx + 8, floor - 17, 6, 17)
              c.fillRect(hx - 17, floor - 24, 34, 8)
            }
            canvasPet(c, p.look, 'run', t, 160 + p.x - x, floor - p.y * 0.68, 74, { face: 1.1 })
          }
          canvasPet(c, S, y > 10 ? 'happy' : 'run', t, 160, 404 - y, 104, { face: 1.1 })
          c.fillStyle = '#ffeac5'
          c.fillRect(43, 27, 862, 10)
          for (let p of [...Object.values(peers), { x, me: true }]) {
            c.fillStyle = p.me ? '#b64d32' : '#20796d'
            c.beginPath()
            c.arc(43 + (p.x / 5800) * 862, 32, p.me ? 13 : 10, 0, 7)
            c.fill()
          }
          sync(t, { x, y })
          stat('點擊跨欄　' + Math.floor(x / 10) + ' / 580 m')
          if (x >= 5800) {
            send({ end: true })
            done(580)
          }
        }
      } else arena()
      function arena() {
        let me = { x: slot ? 8 : 2, z: slot ? 8 : 2, a: slot ? -2.35 : 0.79, h: 100 },
          enemy = { x: slot ? 2 : 8, z: slot ? 2 : 8, h: 100 },
          flash = 0,
          hurt = 0,
          cd = 0,
          weapon = 0,
          sticky = 0,
          botTimer = 3,
          hit = 0
        let dragX
        canvas.onpointerdown = (e) => {
          canvas.setPointerCapture(e.pointerId)
          dragX = e.clientX
        }
        canvas.onpointermove = (e) => {
          if (dragX != null) {
            me.a += ((e.clientX - dragX) / canvas.clientWidth) * 2.45
            dragX = e.clientX
          }
        }
        canvas.onlostpointercapture = () => (dragX = null)
        const walls = [
          [0, 0, 10, 0],
          [0, 10, 10, 10],
          [0, 0, 0, 10],
          [10, 0, 10, 10],
          [1, 4, 3, 4],
          [7, 6, 9, 6],
          [4, 7, 4, 9],
          [6, 1, 6, 3],
        ]
        const drawArena = arena3D(walls, c),
          opponent = document.createElement('canvas')
        opponent.width = 240
        opponent.height = 320
        const guns = [
          ['鋼筆', 19, 0.26, 0.1],
          ['噴墨刷', 32, 0.67, 0.32],
          ['墨水球', 48, 1.08, 0.17],
        ]
        pad([
          ['KeyA', '轉左'],
          ['KeyD', '轉右'],
          ['KeyW', '前進'],
          ['KeyS', '後退'],
          ['Space', '發射'],
        ])
        $('#controls').insertAdjacentHTML(
          'beforeend',
          btn('換筆', () => (weapon = (weapon + 1) % 3)),
        )
        recv = (m) => {
          let p = m.p
          if (!p) return
          if ([p.x, p.z, p.h].every(Number.isFinite)) enemy = p
          if (p.damage && [19, 32, 48].includes(p.damage)) {
            if (p.damage === 48) sticky = 1.35
            me.h -= p.damage
            hurt = 0.2
            if (me.h <= 0) {
              send({ lost: true })
              done('墨水用盡', false)
            }
          }
          if (p.lost) done(100)
        }
        function depth(angle) {
          let dx = sin(angle),
            dz = Math.cos(angle),
            min = 99,
            face = 0
          walls.forEach(([x, z, X, Z], j) => {
            let d = x == X ? (x - me.x) / dx : (z - me.z) / dz,
              l = x == X ? me.z + dz * d : me.x + dx * d
            if (d > 0 && d < min && l >= (x == X ? z : x) && l <= (x == X ? Z : X)) {
              min = d
              face = j
            }
          })
          return [min, face]
        }
        tick = (t, dt) => {
          if (count < 2) return stat('等待對手加入')
          if (!net) {
            enemy.x = 7.7 + sin(t) * 1.1
            enemy.z = 8 + sin(t * 1.7)
            botTimer -= dt
          }
          me.a += (!!keys.KeyD - !!keys.KeyA) * dt * 2
          let step = (!!keys.KeyW - !!keys.KeyS) * dt * (sticky > 0 ? 1.25 : 3)
          if (depth(me.a + (step < 0 ? Math.PI : 0))[0] > 0.27) {
            me.x += sin(me.a) * step
            me.z += Math.cos(me.a) * step
          }
          let dx = enemy.x - me.x,
            dz = enemy.z - me.z,
            r = Math.hypot(dx, dz),
            angle = Math.atan2(dx, dz),
            off = Math.atan2(sin(angle - me.a), Math.cos(angle - me.a)),
            clear = r < depth(angle)[0]
          if (!net && clear && botTimer < 0) {
            botTimer = 2.5
            hurt = 0.18
            me.h -= 10
            if (me.h <= 0) return done('墨水用盡，試試躲到牆後', false)
          }
          sticky -= dt
          hit -= dt
          if (!drawArena?.(t, me, enemy, weapon, flash, step)) {
            c.fillStyle = '#a5d9da'
            c.fillRect(0, 0, 960, 240)
            c.fillStyle = '#eec489'
            c.fillRect(0, 240, 960, 240)
            for (let x = 0; x < 960; x += 3) {
              let a = Math.atan((x - 480) / 635),
                [dist, j] = depth(me.a + a),
                h = 460 / (dist * Math.cos(a)),
                shade = clamp(118 + dist * 10 + (j % 2) * 30, 0, 245)
              c.fillStyle = `rgb(${shade * 0.53},${shade * 0.94},${shade * 0.89})`
              c.fillRect(x, 240 - h / 2, 3, h)
              c.fillStyle = '#444'
              c.fillRect(x, 240 + h / 2, 3, 2)
              c.fillRect(x, 240 - h / 2, 3, 2)
            }
            if (clear && Math.abs(off) < 0.84) {
              let h = Math.min(375, 610 / r)
              Q2.paint(opponent, enemy.look || { fur: 0, shirt: 7, hat: 6 }, 'idle', t, { shadow: false })
              c.drawImage(opponent, 480 + 635 * Math.tan(off) - h * 0.375, 240 - h * 0.56, h * 0.75, h)
            }
          }
          let [name, power, wait, spread] = guns[weapon]
          cd -= dt
          flash -= dt
          hurt -= dt
          if (keys.Space && cd <= 0) {
            cd = wait
            flash = 0.15
            fx(130, 0.16)
            if (clear && (weapon !== 1 || r < 4.5) && Math.abs(off) < spread + 0.23 / r) {
              hit = 0.18
              if (net) send({ damage: power })
              else if ((enemy.h -= power) <= 0) return done(100)
            }
          }
          if (flash > 0) {
            for (let n = 0; n < 12; n++) {
              c.fillStyle = ['#12669f', '#83d2cc', '#a69af0'][weapon]
              c.beginPath()
              c.arc(480 + sin(n * 13) * spread * 600, 240 + sin(n * 7) * spread * 340, 3 + weapon * 4, 0, 7)
              c.fill()
            }
          }
          c.fillStyle = '#453126'
          c.fillRect(391, 426, 178, 14)
          c.fillStyle = ['#78dbff', '#81edc7', '#cebbff'][weapon]
          c.fillRect(391, 426, 178 * clamp(1 - cd / wait, 0, 1), 14)
          c.fillStyle = hit > 0 ? '#ffbe53' : '#fff8d0'
          c.strokeStyle = '#403427'
          c.lineWidth = 3
          c.font = 'bold 35px serif'
          c.strokeText('＋', 462, 251)
          c.fillText('＋', 462, 251)
          if (hurt > 0) {
            c.strokeStyle = '#ee7259'
            c.lineWidth = 28
            c.strokeRect(0, 0, 960, 480)
          }
          stat(
            name +
              (sticky > 0 ? ' · 緩速' : [' · 速射', ' · 近距廣角', ' · 減速'][weapon]) +
              ' · 我 ' +
              me.h +
              '　對方 ' +
              enemy.h,
          )
          sync(t, me)
        }
      }
    }
    if (!net) return init()
    hud.textContent='連線中…'
    ws = new WebSocket(
      (location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host + '/ws/' + (joining?'join':mode) + '/' + room,
    )
    send = (p) => {
      if (ws.readyState === 1) ws.send(JSON.stringify(p))
    }
    ws.onmessage = (e) => {
      if (finished) return
      let m = JSON.parse(e.data)
      if (m.slot !== undefined) {
        i=m.game;room=m.code;slot = m.slot
        init()
        return
      }
      if (m.count) {
        count = m.count
        stat(count < 2 ? '等待朋友…' : '已連線')
      }
      if (m.left != null) delete peers[m.left]
      if (m.p) {
        const safe = {}
        for (let [key, max] of Object.entries({ fur: 3, hat: 15, shirt: 16, accessory: 8 })) {
          let v = m.p.look?.[key]
          safe[key] = Number.isInteger(v) && v >= 0 && v <= max ? v : 0
        }
        m.p.look = safe
      }
      if (ready && !finished) recv(m)
    }
    ws.onclose = (event) => {
      if (!finished) {
        tick = () => {}
        const message=({4404:'找不到房號，請確認房主已開房。',4403:'房間已滿或此帳號已在房內。',4409:'房號已用於另一款遊戲，請從大廳加入。',4429:'連線太頻繁，請稍後再試。'})[event.code]||'連線中斷，請確認主機仍在執行。'
        stat(message)
        modal('未能連線','<p>'+message+'</p>'+btn('回大廳',()=>go('play',1)),'',()=>go('play',1))
      }
    }
    clean.push(() => {
      ws.onclose = ws.onmessage = null
      ws.close()
    })
  }
}
