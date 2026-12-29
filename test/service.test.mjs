import { test } from "node:test"
import assert from "node:assert/strict"
import { assertServiceProcess } from "../src/service.mjs"

test("refuse de contrôler la lampe depuis un serveur OpenCode différent", () => {
  assert.doesNotThrow(() => assertServiceProcess({ pid: 42 }, 42))
  assert.throws(() => assertServiceProcess({ pid: 13 }, 42), /service/)
})
