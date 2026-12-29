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
  assert.deepEqual(updates[0], { state: "working", color: "#ff8000", connected: true, error: null })
})
