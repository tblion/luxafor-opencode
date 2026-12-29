import test from "node:test"
import assert from "node:assert/strict"
import { createLampStatusMonitor, presentLampStatus, unavailableLampStatus } from "../src/tui-status.mjs"

test("reports the state as unavailable until the server confirms it", () => {
  assert.deepEqual(unavailableLampStatus(), {
    state: "unavailable",
    label: "Indisponible",
    color: "#888888",
    connected: false,
    error: null,
    ledOff: false,
  })
})

test("presents a server-confirmed status and configured color", () => {
  assert.deepEqual(presentLampStatus({
    state: "attention", color: "#f01010", connected: true, error: null,
  }), {
    state: "attention", label: "Attention requise", color: "#f01010", connected: true, error: null, ledOff: false,
  })
})

test("signale une LED éteinte par économie d'énergie", () => {
  assert.deepEqual(presentLampStatus({
    state: "idle", color: "#00ff00", connected: true, error: null, ledOff: true,
  }), {
    state: "idle", label: "Inactif — LED éteinte", color: "#888888", connected: true,
    error: null, ledOff: true,
  })
})

test("does not present a disconnected server state as a real lamp state", () => {
  assert.deepEqual(presentLampStatus({
    state: "working", color: "#ff8000", connected: false, error: "HID indisponible",
  }), {
    state: "unavailable",
    label: "Indisponible",
    color: "#888888",
    connected: false,
    error: "HID indisponible",
    ledOff: false,
  })
})

test("rejects malformed or missing server status", () => {
  assert.equal(presentLampStatus({ state: "idle" }).state, "unavailable")
  assert.equal(presentLampStatus(null).state, "unavailable")
})

test("refreshes the heartbeat on disconnected responses and preserves their error", () => {
  let now = 100
  const monitor = createLampStatusMonitor({ now: () => now, timeout: 6000 })
  const disconnected = {
    state: "unavailable", color: "#888888", connected: false, error: "HID indisponible",
  }

  assert.equal(monitor.receive(disconnected).error, "HID indisponible")
  now = 5000
  assert.equal(monitor.receive(disconnected).error, "HID indisponible")
  now = 10001
  assert.equal(monitor.expire(), undefined)
  assert.equal(monitor.receive(disconnected).error, "HID indisponible")
})

test("marks the state unavailable when valid heartbeat messages stop", () => {
  let now = 100
  const monitor = createLampStatusMonitor({ now: () => now, timeout: 6000 })
  monitor.receive({
    state: "unavailable", color: "#888888", connected: false, error: "HID indisponible",
  })

  now = 6100
  assert.equal(monitor.expire(), undefined)
  now = 6101
  assert.deepEqual(monitor.expire(), unavailableLampStatus())
  assert.equal(monitor.expire(), undefined)
})
