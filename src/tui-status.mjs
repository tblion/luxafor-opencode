export function unavailableLampStatus() {
  return { state: "unavailable", label: "Indisponible", color: "#888888", connected: false, error: null }
}

export function presentLampStatus(status) {
  if (!status || typeof status.connected !== "boolean" ||
      !["attention", "working", "idle", "unavailable"].includes(status.state) ||
      typeof status.color !== "string" || !/^#[0-9a-f]{6}$/i.test(status.color) ||
      (status.error !== null && typeof status.error !== "string")) {
    return unavailableLampStatus()
  }
  if (!status.connected) {
    return { ...unavailableLampStatus(), error: status.error }
  }
  return {
    state: status.state,
    label: status.state === "attention" ? "Attention requise" :
      status.state === "working" ? "En cours" :
        status.state === "idle" ? "Au repos" : "Indisponible",
    color: /^#[0-9a-f]{6}$/i.test(status.color) ? status.color : "#888888",
    connected: true,
    error: status.error,
  }
}

export function createLampStatusMonitor({ now = Date.now, timeout = 6000 } = {}) {
  let lastConfirmation
  let current = unavailableLampStatus()

  return {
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

function isValidStatus(status) {
  return status && typeof status.connected === "boolean" &&
    ["attention", "working", "idle", "unavailable"].includes(status.state) &&
    typeof status.color === "string" && /^#[0-9a-f]{6}$/i.test(status.color) &&
    (status.error === null || typeof status.error === "string")
}
