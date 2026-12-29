import { test } from "node:test"
import assert from "node:assert/strict"
import { createRunner } from "../src/runner.mjs"

test("désactivé, le plugin ne contacte pas le périphérique", async () => {
  let opened = 0
  const stop = createRunner({}, { enabled: false }, () => { opened++; return {} })
  await stop()
  assert.equal(opened, 0)
})

test("à l'arrêt, éteint l'Orb et libère le périphérique", async () => {
  const calls = []
  const orb = { set: async (color) => calls.push(color), close: async () => calls.push("closed") }
  const ctx = { session: { active: async () => ({}) }, debug: { location: { list: async () => [] } } }
  const stop = createRunner(ctx, {}, () => orb)
  await new Promise((resolve) => setImmediate(resolve))
  await stop()
  assert.deepEqual(calls, [[0, 255, 0], [0, 0, 0], "closed"])
})

test("publie l'état uniquement après l'écriture HID", async () => {
  const updates = []
  const ctx = { session: { active: async () => ({ a: {} }) }, debug: { location: { list: async () => [] } } }
  const stop = createRunner(ctx, { shutdown: "keep" }, () => ({ set: async () => {}, close: async () => {} }), (value) => updates.push(value))
  await new Promise((resolve) => setImmediate(resolve))
  await stop()
  assert.deepEqual(updates[0], { state: "working", color: "#ff8000", connected: true, error: null, ledOff: false })
})

test("éteint une seule fois après une heure d'inactivité et rallume au retour d'une session", async () => {
  let now = 0
  let snapshot = {}
  let scheduled
  const writes = []
  const updates = []
  const ctx = { session: { active: async () => snapshot }, debug: { location: { list: async () => [] } } }
  const stop = createRunner(ctx, { shutdown: "keep" },
    () => ({ set: async (color) => writes.push(color), close: async () => {} }),
    (value) => updates.push(value),
    {
      idleTimeout: 10,
      now: () => now,
      schedule: (callback) => { scheduled = callback; return 1 },
      cancel: () => {},
    })
  const tick = async (time) => {
    now = time
    const callback = scheduled
    callback()
    await new Promise((resolve) => setImmediate(resolve))
  }

  await new Promise((resolve) => setImmediate(resolve))
  await tick(10)
  await tick(20)
  assert.deepEqual(writes, [[0, 255, 0], [0, 0, 0]])
  assert.equal(updates.at(-1).ledOff, true)

  snapshot = { session: {} }
  await tick(22)
  assert.deepEqual(writes.at(-1), [255, 128, 0])
  assert.equal(updates.at(-1).ledOff, false)
  await stop()
})

test("confirme de nouveau l'extinction après une indisponibilité pendant l'inactivité", async () => {
  let now = 0
  let scheduled
  let failNextRead = false
  const writes = []
  const updates = []
  const ctx = {
    session: {
      active: async () => {
        if (failNextRead) {
          failNextRead = false
          throw Error("offline")
        }
        return {}
      },
    },
    debug: { location: { list: async () => [] } },
  }
  const stop = createRunner(ctx, { shutdown: "keep" },
    () => ({ set: async (color) => writes.push(color), close: async () => {} }),
    (value) => updates.push(value),
    {
      idleTimeout: 10,
      now: () => now,
      schedule: (callback) => { scheduled = callback; return 1 },
      cancel: () => {},
    })
  const tick = async (time) => {
    now = time
    const callback = scheduled
    callback()
    await new Promise((resolve) => setImmediate(resolve))
  }

  await new Promise((resolve) => setImmediate(resolve))
  await tick(10)
  assert.deepEqual(writes, [[0, 255, 0], [0, 0, 0]])
  failNextRead = true
  await tick(12)
  assert.equal(updates.at(-1).connected, false)
  await tick(14)

  assert.deepEqual(writes, [[0, 255, 0], [0, 0, 0], [0, 0, 0]])
  assert.equal(updates.at(-1).ledOff, true)
  await stop()
})
