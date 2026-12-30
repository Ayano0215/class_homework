const hanging = {
  pick(d) {
    return {
      fur: d.fur || 0,
      shirt: d.shirt || 0,
      hat: d.hat || 0,
      accessory: d.accessory || 0,
      pose: d.pose || 'idle',
    }
  },
  async read(member) {
    if (!member) return JSON.parse(localStorage.getItem('qi.hangers') || '{}')
    let res = await fetch('/api/looks')
    if (!res.ok) throw Error('請重新登入')
    return (await res.json()).looks
  },
  async change(member, op, d) {
    if (member) return (await api(op, d)).looks
    let looks = await this.read(false)
    if (op === 'remove') delete looks[d.slot]
    else looks[d.slot] = d
    localStorage.setItem('qi.hangers', JSON.stringify(looks))
    return looks
  },
}
