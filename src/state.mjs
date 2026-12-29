const STATES = ["attention", "working", "idle"]
const DEFAULT_COLORS = { attention: "#ff0000", working: "#ff8000", idle: "#00ff00" }

export function normalizeOptions(raw = {}) {
  const priority = raw.priority ?? STATES
  const colors = { ...DEFAULT_COLORS, ...raw.colors }
  const brightness = raw.brightness ?? 1
  if (!Array.isArray(priority) || priority.length !== 3 || new Set(priority).size !== 3 ||
      priority.some((state) => !STATES.includes(state))) throw new Error("Invalid priority")
  if (typeof brightness !== "number" || !Number.isFinite(brightness) || brightness < 0 || brightness > 1)
    throw new Error("Invalid brightness")
  for (const state of STATES) {
    if (typeof colors[state] !== "string" || !/^#[0-9a-f]{6}$/i.test(colors[state]))
      throw new Error(`Invalid color: ${state}`)
  }
  if (raw.enabled !== undefined && typeof raw.enabled !== "boolean") throw new Error("Invalid enabled")
  if (raw.shutdown !== undefined && !["off", "keep"].includes(raw.shutdown)) throw new Error("Invalid shutdown")
  return { priority: [...priority], colors, brightness, enabled: raw.enabled ?? true, shutdown: raw.shutdown ?? "off" }
}

export function aggregate(snapshot, options) {
  const present = new Set(["idle"])
  if (snapshot.active.length) present.add("working")
  if (snapshot.permissions.length || snapshot.forms.length) present.add("attention")
  return options.priority.find((state) => present.has(state))
}

export function rgb(state, options) {
  const color = options.colors[state]
  return [1, 3, 5].map((index) => Math.round(parseInt(color.slice(index, index + 2), 16) * options.brightness))
}
