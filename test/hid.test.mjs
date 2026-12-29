import { test } from "node:test"
import assert from "node:assert/strict"
import { Orb } from "../src/hid.mjs"

test("envoie la couleur à l'Orb et évite les écritures redondantes", async () => {
  const writes = []
  const device = { write: (data) => writes.push(data), close() {} }
  const hid = { devicesAsync: async () => [{ vendorId: 0x04d8, productId: 0xf372, product: "LUXAFOR ORB", path: "orb" }], HIDAsync: { open: async () => device } }
  const orb = new Orb(hid)
  await orb.set([12, 34, 56])
  await orb.set([12, 34, 56])
  assert.deepEqual(writes, [[0, 1, 255, 12, 34, 56, 0, 0, 0]])
})

test("réessaie après une déconnexion", async () => {
  let attempts = 0
  const hid = { devicesAsync: async () => [{ vendorId: 0x04d8, productId: 0xf372, product: "LUXAFOR ORB", path: "orb" }], HIDAsync: { open: async () => ({ write() { if (++attempts === 1) throw Error("disconnected") }, close() {} }) } }
  const orb = new Orb(hid)
  await assert.rejects(orb.set([1, 2, 3]))
  await orb.set([1, 2, 3])
  assert.equal(attempts, 2)
})

test("redétecte un Orb rebranché même si la couleur ne change pas", async () => {
  let attached = true
  let writes = 0
  const hid = { devicesAsync: async () => attached ? [{ vendorId: 0x04d8, productId: 0xf372, product: "LUXAFOR ORB", path: "orb" }] : [], HIDAsync: { open: async () => ({ write() { writes++ }, close() {} }) } }
  const orb = new Orb(hid)
  await orb.set([1, 2, 3])
  attached = false
  await assert.rejects(orb.set([1, 2, 3]))
  attached = true
  await orb.set([1, 2, 3])
  assert.equal(writes, 2)
})
