import { normalizeOptions } from "./state.mjs"
import { refresh } from "./controller.mjs"
import { createIdlePowerTracker } from "./idle-power.mjs"

export function createRunner(ctx, rawOptions, makeOrb, publish = () => {}, runtime = {}) {
  const { idleTimeout = 3_600_000, now = Date.now, schedule = setTimeout, cancel = clearTimeout } = runtime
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
  let ledOff = false
  let needsHidConfirmation = false
  const idlePower = createIdlePowerTracker({ timeout: idleTimeout })
  const run = () => {
    running = refresh(ctx, options).then(async ({ state, color }) => {
      lastError = undefined
      const shouldTurnOff = idlePower.update(state, now())
      if (!shouldTurnOff || !ledOff || needsHidConfirmation) {
        await orb.set(shouldTurnOff ? [0, 0, 0] : color)
      }
      ledOff = shouldTurnOff
      needsHidConfirmation = false
      publish({
        state,
        color: ledOff ? "#888888" : `#${color.map((component) => component.toString(16).padStart(2, "0")).join("")}`,
        connected: true,
        error: null,
        ledOff,
      })
    }).catch((error) => {
      if (lastError !== error.message) console.error("[luxafor-orb]", error.message)
      lastError = error.message
      needsHidConfirmation = true
      idlePower.update("unavailable", now())
      publish({ state: "unavailable", color: "#888888", connected: false, error: error.message, ledOff })
    }).finally(() => {
      if (!stopped) {
        timer = schedule(run, 2000)
        timer.unref?.()
      }
    })
  }
  run()
  return async () => {
    stopped = true
    cancel(timer)
    await running
    if (options.shutdown === "off") {
      try { await orb.set([0, 0, 0]) } catch {}
    }
    await orb.close()
  }
}
