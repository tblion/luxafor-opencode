import { test } from "node:test"
import assert from "node:assert/strict"
import { refresh } from "../src/controller.mjs"
import { normalizeOptions } from "../src/state.mjs"

test("récupère les attentes dans tous les emplacements du service", async () => {
  const client = {
    session: { active: async () => ({ a: { type: "running" } }) },
    debug: { location: { list: async () => [{ directory: "/one" }, { directory: "/two" }] } },
    form: { list: async ({ location }) => ({ data: location.directory === "/two" ? [{ id: "f" }] : [] }) },
    permission: { request: { list: async () => ({ data: [] }) } },
  }
  assert.deepEqual(await refresh(client, normalizeOptions()), { state: "attention", color: [255, 0, 0] })
})

test("ne remplace pas l'état par défaut quand une lecture échoue", async () => {
  const ctx = { session: { active: async () => { throw Error("offline") } }, debug: { location: { list: async () => [] } } }
  await assert.rejects(refresh(ctx, normalizeOptions()))
})
