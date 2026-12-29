import { test } from "node:test"
import assert from "node:assert/strict"
import { createShared } from "../src/shared.mjs"

test("les emplacements partagent un pilote et le dernier libère la lampe", async () => {
  let starts = 0
  let stops = 0
  let notify
  const shared = createShared((publish) => { starts++; notify = publish; return async () => { stops++ } })
  const first = []
  const second = []
  const releaseFirst = shared.acquire((status) => first.push(status))
  const releaseSecond = shared.acquire((status) => second.push(status))
  notify({ state: "working" })
  assert.equal(starts, 1)
  assert.deepEqual(first, [{ state: "working" }])
  assert.deepEqual(second, [{ state: "working" }])
  await releaseFirst()
  assert.equal(stops, 0)
  assert.equal(shared.empty(), false)
  await releaseSecond()
  assert.equal(stops, 1)
  assert.equal(shared.empty(), true)
})

test("attend la fin de la fermeture avant un nouveau démarrage", async () => {
  let finish
  let starts = 0
  const shared = createShared(() => {
    starts++
    return () => new Promise((resolve) => { finish = resolve })
  })
  const release = shared.acquire(() => {})
  const closing = release()
  const releaseNext = shared.acquire(() => {})
  assert.equal(starts, 1)
  finish()
  await closing
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(starts, 2)
  const closingNext = releaseNext()
  finish()
  await closingNext
})
