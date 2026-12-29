import { test } from "node:test"
import assert from "node:assert/strict"
import plugin from "../src/index.mjs"

test("exporte un plugin serveur OpenCode V2", () => {
  assert.equal(plugin.id, "luxafor-orb")
  assert.equal(typeof plugin.setup, "function")
})

test("enregistre une réponse RPC même quand le plugin est désactivé", async () => {
  let handler
  let disposed = false
  const ctx = {
    options: { enabled: false },
    rpc: { register: async (_contract, handlers) => {
      handler = handlers.status
      return { events: { emit: async () => {} }, dispose: async () => { disposed = true } }
    } },
  }
  const cleanup = await plugin.setup(ctx)
  assert.equal((await handler()).connected, false)
  assert.equal((await handler()).ledOff, false)
  await cleanup()
  assert.equal(disposed, true)
})
