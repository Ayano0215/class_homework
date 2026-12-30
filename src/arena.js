function arena3D(walls, c) {
  // Only the arena uses WebGL. The opponent is the same 2D puppet.
  let renderer,
    failed = false
  try {
    const canvas = document.createElement('canvas'),
      gl = canvas.getContext('webgl2', { antialias: true })
    if (!gl) return null
    renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true })
    canvas.addEventListener('webglcontextlost', () => (failed = true))
  } catch {
    return null
  }
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xffedca, 2.12)
  sun.position.set(-4, 8, 5)
  scene.add(new T.HemisphereLight(0xfff9eb, 0xe9bbaa, 1.76), sun)
  const cel = document.createElement('canvas')
  cel.width = 240
  cel.height = 320
  const map = new T.CanvasTexture(cel)
  map.colorSpace = T.SRGBColorSpace
  const mascot = new T.Mesh(
    new T.PlaneGeometry(1, 1.34),
    new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.06, side: T.DoubleSide }),
  )
  scene.add(mascot)
  const camera = new T.PerspectiveCamera(41.4, 2, 0.035, 38)

  scene.background = new T.Color('#b1e0dd')
  const plank = (g, x, y, z, color, parent = scene) => {
    let obj = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: 1 }))
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const box = (x, y, z, a, b, d, color) => plank(new T.BoxGeometry(a, b, d), x, y, -z, color)
  box(5, -0.06, 5, 11, 0.1, 11, '#e1b977')
  for (let j = 0; j < 20; j++) box(5, -0.009, j / 2, 10, 0.003, 0.022, '#bb8a63')
  const disk = new T.CircleGeometry(0.39, 24)
  const shade = plank(disk, 0, 0.002, 0, '#927150')
  shade.rotation.x = -Math.PI / 2
  for (let [x, z, X, Z] of walls) {
    let dx = X - x,
      dz = Z - z,
      n = (dx + dz) * 2
    for (let i = 0; i < n; i++) {
      let k = (i + 0.5) / n,
        h = 1.12 + 0.036 * sin(i * 4 + x)
      box(
        x + dx * k,
        h / 2,
        z + dz * k,
        dx ? 0.49 : 0.15,
        h,
        dz ? 0.49 : 0.15,
        ['#548780', '#548780', '#52847d', '#649687'][i % 4],
      )
    }
    box((x + X) / 2, 1.14, (z + Z) / 2, dx + 0.22, 0.075, dz + 0.22, '#f6d594')
    for (let i = 0; i <= n; i += 4) {
      let h = 1.38 + 0.06 * sin(i * 7)
      plank(
        new T.CylinderGeometry(0.124, 0.15, h, 10),
        x + (dx * i) / n,
        h * 0.5,
        -z - (dz * i) / n,
        '#995641',
      )
      plank(new T.CylinderGeometry(0.13, 0.13, 0.04, 10), x + (dx * i) / n, h, -z - (dz * i) / n, '#efbc7f')
    }
  }
  const wand = new T.Group()
  camera.add(wand)
  scene.add(camera)
  const barrel = plank(new T.CylinderGeometry(0.043, 0.067, 0.33, 12), 0, 0, 0, '#ef9d3f', wand)
  for (let y of [0.07, 0.15, -0.08])
    plank(new T.CylinderGeometry(0.062, 0.062, 0.026, 12), 0, y, 0, '#ffdb7e', wand)
  const tip = plank(new T.CylinderGeometry(0.022, 0.051, 0.115, 12), 0, 0.208, 0, '#255675', wand)
  wand.rotation.set(-1.19, -0.42, 0.35)
  renderer.setSize(864, 432, false)
  clean.push(() => {
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    renderer.dispose()
    renderer.forceContextLoss()
  })
  return (t, me, enemy, weapon, flash, step) => {
    if (failed) return false
    camera.position.set(me.x, 0.59 + (!reduce && step ? 0.025 * sin(12 * t) : 0), -me.z)
    camera.rotation.y = -me.a
    wand.position.set(0.265, -0.179, -0.59 + Math.max(0, flash) * 0.61)
    barrel.material.color.set(['#cb6544', '#559585', '#6d6ab4'][weapon])
    tip.scale.set([1, 2, 0.95][weapon], [1, 0.66, 1.8][weapon], 1)
    mascot.position.set(enemy.x, 0.62, -enemy.z)
    mascot.rotation.y = -me.a
    shade.position.set(enemy.x, 0.003, -enemy.z)
    Q2.paint(cel, enemy.look || { fur: 0, shirt: 7, hat: 6 }, 'idle', t, { shadow: false })
    map.needsUpdate = true
    renderer.render(scene, camera)
    c.drawImage(renderer.domElement, 0, 0, 960, 480)
    return true
  }
}
