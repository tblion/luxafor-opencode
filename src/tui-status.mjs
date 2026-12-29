/**
 * @returns {{ state: string, label: string, color: string, connected: boolean, error: string | null, ledOff: boolean }}
 */
export function unavailableLampStatus() {
  return { state: "unavailable", label: "Indisponible", color: "#888888", connected: false, error: null, ledOff: false }
}

/**
 * @param {unknown} status
 */
export function presentLampStatus(status) {
  if (!isValidStatus(status)) {
    return unavailableLampStatus()
  }
  const value = /** @type {Record<string, unknown>} */ (status)
  if (!value.connected) {
    return { ...unavailableLampStatus(), error: /** @type {string | null} */ (value.error) }
  }
  return {
    state: /** @type {"attention" | "working" | "idle" | "unavailable"} */ (value.state),
    label: value.ledOff ? "Inactif — LED éteinte" :
      value.state === "attention" ? "Attention requise" :
      value.state === "working" ? "En cours" :
        value.state === "idle" ? "Au repos" : "Indisponible",
    color: value.ledOff ? "#888888" : /** @type {string} */ (value.color),
    connected: true,
    error: /** @type {string | null} */ (value.error),
    ledOff: value.ledOff === true,
  }
}

export function createLampStatusMonitor({ now = Date.now, timeout = 6000 } = {}) {
  /** @type {number | undefined} */
  let lastConfirmation
  let current = unavailableLampStatus()

  return {
    /**
     * @param {unknown} status
     */
    receive(status) {
      if (!isValidStatus(status)) return current
      lastConfirmation = now()
      current = presentLampStatus(status)
      return current
    },
    expire() {
      if (lastConfirmation === undefined || now() - lastConfirmation <= timeout) return undefined
      lastConfirmation = undefined
      current = unavailableLampStatus()
      return current
    },
  }
}

/**
 * @param {unknown} status
 */
function isValidStatus(status) {
  if (!status || typeof status !== "object") return false
  const value = /** @type {Record<string, unknown>} */ (status)
  return typeof value.connected === "boolean" &&
    ["attention", "working", "idle", "unavailable"].includes(/** @type {string} */ (value.state)) &&
    typeof value.color === "string" && /^#[0-9a-f]{6}$/i.test(value.color) &&
    (value.ledOff === undefined || typeof value.ledOff === "boolean") &&
    (value.error === null || typeof value.error === "string")
}
