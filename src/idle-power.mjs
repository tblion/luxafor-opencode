export function createIdlePowerTracker({ timeout = 3_600_000 } = {}) {
  let idleSince
  let pausedAt
  let ledOff = false

  return {
    update(state, now = Date.now()) {
      if (state === "unavailable") {
        if (idleSince !== undefined && pausedAt === undefined) pausedAt = now
        return ledOff
      }

      if (state !== "idle") {
        idleSince = undefined
        pausedAt = undefined
        ledOff = false
        return false
      }

      if (idleSince === undefined) idleSince = now
      if (pausedAt !== undefined) {
        idleSince += now - pausedAt
        pausedAt = undefined
      }
      ledOff = ledOff || now - idleSince >= timeout
      return ledOff
    },
  }
}
