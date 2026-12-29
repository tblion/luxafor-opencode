import { test } from "node:test"
import assert from "node:assert/strict"
import { aggregate, normalizeOptions, rgb } from "../src/state.mjs"

test("les interventions priment sur les sessions actives", () => {
  const options = normalizeOptions({})
  assert.equal(aggregate({ active: ["a"], permissions: ["b"], forms: [] }, options), "attention")
  assert.equal(aggregate({ active: ["a"], permissions: [], forms: [] }, options), "working")
  assert.equal(aggregate({ active: [], permissions: [], forms: [] }, options), "idle")
})

test("la priorité peut être modifiée", () => {
  const options = normalizeOptions({ priority: ["working", "attention", "idle"] })
  assert.equal(aggregate({ active: ["a"], permissions: [], forms: ["b"] }, options), "working")
})

test("la couleur est réglable avec une luminosité relative", () => {
  const options = normalizeOptions({ colors: { working: "#804020" }, brightness: 0.5 })
  assert.deepEqual(rgb("working", options), [64, 32, 16])
})

test("les paramètres invalides sont rejetés", () => {
  assert.throws(() => normalizeOptions({ brightness: 2 }))
  assert.throws(() => normalizeOptions({ priority: ["idle"] }))
  assert.throws(() => normalizeOptions({ colors: { idle: "green" } }))
})
