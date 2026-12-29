import { normalizeOptions } from "./state.mjs"
import { refresh } from "./controller.mjs"

export function createRunner(ctx, rawOptions, makeOrb, publish = () => {}) {
  let options
  try {
    options = normalizeOptions(rawOptions)
  } catch (error) {
    console.error("[luxafor-orb] Invalid options; using defaults:", error.message)
    options = normalizeOptions({})
  }
  if (!options.enabled) return async () => {}
  const orb = makeOrb()
  let stopped = false
  let timer
  let running = Promise.resolve()
  let lastError
  const run = () => {
    running = refresh(ctx, orb, options).then(({ state, color }) => {
      lastError = undefined
      publish({ state, color: `#${color.map((component) => component.toString(16).padStart(2, "0")).join("")}`, connected: true, error: null })
    }).catch((error) => {
      if (lastError !== error.message) console.error("[luxafor-orb]", error.message)
      lastError = error.message
      publish({ state: "unavailable", color: "#888888", connected: false, error: error.message })
    }).finally(() => {
      if (!stopped) {
        timer = setTimeout(run, 2000)
        timer.unref?.()
      }
    })
  }
  run()
  return async () => {
    stopped = true
    clearTimeout(timer)
    await running
    if (options.shutdown === "off") {
      try { await orb.set([0, 0, 0]) } catch {}
    }
    await orb.close()
  }
}
