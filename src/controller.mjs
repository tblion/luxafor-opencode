import { aggregate, rgb } from "./state.mjs"

export async function refresh(client, orb, options) {
  const request = { signal: AbortSignal.timeout(5000) }
  const [activeSessions, locations] = await Promise.all([
    client.session.active(request),
    client.debug.location.list(request),
  ])
  const requests = await Promise.all(locations.map(async (location) => {
    const [permissions, forms] = await Promise.all([
      client.permission.request.list({ location }, request),
      client.form.list({ location }, request),
    ])
    return { permissions: permissions.data, forms: forms.data }
  }))
  const snapshot = {
    active: Object.keys(activeSessions),
    permissions: requests.flatMap((request) => request.permissions),
    forms: requests.flatMap((request) => request.forms),
  }
  const state = aggregate(snapshot, options)
  const color = rgb(state, options)
  await orb.set(color)
  return { state, color }
}
