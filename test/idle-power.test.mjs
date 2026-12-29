import { test } from "node:test"
import assert from "node:assert/strict"
import { createIdlePowerTracker } from "../src/idle-power.mjs"

test("éteint après le délai exact d'inactivité continue", () => {
  const tracker = createIdlePowerTracker({ timeout: 10 })

  assert.equal(tracker.update("idle", 100), false)
  assert.equal(tracker.update("idle", 109), false)
  assert.equal(tracker.update("idle", 110), true)
  assert.equal(tracker.update("idle", 111), true)
})

test("réinitialise le délai dès qu'un état actif revient", () => {
  const tracker = createIdlePowerTracker({ timeout: 10 })

  tracker.update("idle", 0)
  assert.equal(tracker.update("working", 9), false)
  assert.equal(tracker.update("idle", 10), false)
  assert.equal(tracker.update("idle", 20), true)
})

test("met en pause le délai pendant une indisponibilité", () => {
  const tracker = createIdlePowerTracker({ timeout: 10 })

  tracker.update("idle", 0)
  assert.equal(tracker.update("unavailable", 6), false)
  assert.equal(tracker.update("idle", 100), false)
  assert.equal(tracker.update("idle", 103), false)
  assert.equal(tracker.update("idle", 104), true)
})
