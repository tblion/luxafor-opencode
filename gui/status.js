/** @typedef {"attention" | "working" | "idle" | "unavailable"} LampState */
/** @typedef {{ state: LampState, label: string, color: string, connected: boolean, error: string | null, ledOff: boolean }} DesktopLampStatus */

const states = ["attention", "working", "idle", "unavailable"]

/**
 * @returns {DesktopLampStatus}
 */
export function unavailableDesktopLampStatus() {
  return {
    state: "unavailable",
    label: "Indisponible",
    color: "#888888",
    connected: false,
    error: null,
    ledOff: false,
  }
}

/**
 * @param {unknown} status
 * @returns {DesktopLampStatus}
 */
export function presentDesktopLampStatus(status) {
  if (!status || typeof status !== "object") return unavailableDesktopLampStatus()
  const value = /** @type {Record<string, unknown>} */ (status)
  if (
    typeof value.connected !== "boolean" ||
    !states.includes(/** @type {LampState} */ (value.state)) ||
    typeof value.color !== "string" ||
    !/^#[0-9a-f]{6}$/i.test(value.color) ||
    typeof value.ledOff !== "boolean" ||
    (value.error !== null && typeof value.error !== "string")
  ) {
    return unavailableDesktopLampStatus()
  }
  if (!value.connected) {
    return { ...unavailableDesktopLampStatus(), error: /** @type {string | null} */ (value.error) }
  }

  const state = /** @type {LampState} */ (value.state)
  const ledOff = value.ledOff
  return {
    state,
    label: ledOff ? "Inactif — LED éteinte" :
      state === "attention" ? "Attention requise" :
      state === "working" ? "En cours" :
        state === "idle" ? "Au repos" : "Indisponible",
    color: ledOff ? "#888888" : value.color,
    connected: true,
    error: /** @type {string | null} */ (value.error),
    ledOff,
  }
}
