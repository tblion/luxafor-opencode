import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import pkg from "../package.json" with { type: "json" }
import { LuxaforOrb } from "../src/rpc.mjs"
import { presentDesktopLampStatus } from "../gui/status.js"

test("déclare la partie GUI Desktop dans le package et son manifeste", () => {
  const manifestPath = resolve("gui/plugin.toml")
  const manifestExists = existsSync(manifestPath)
  const manifest = manifestExists ? readFileSync(manifestPath, "utf8") : ""

  assert.equal(pkg.exports["./gui-experimental"], "./gui/plugin.toml")
  assert.equal(manifestExists, true)
  assert.match(manifest, /^id = "luxafor-orb"$/m)
  assert.match(manifest, /^contract = "1\.23"$/m)
  assert.match(manifest, /^entry = "init\.ts"$/m)
  assert.match(manifest, /^capabilities = \["server-rpc"\]$/m)
})

test("déclare ledOff dans le contrat RPC de lecture et d'événement", () => {
  for (const schema of [LuxaforOrb.methods.status.output, LuxaforOrb.events.status.schema]) {
    assert.deepEqual(schema.properties.ledOff, { type: "boolean" })
    assert.ok(schema.required.includes("ledOff"))
  }
})

test("les modules Desktop restent dans le dossier GUI et présentent le statut de façon sûre", () => {
  const entry = readFileSync(resolve("gui/init.ts"), "utf8")
  assert.doesNotMatch(entry, /from\s+["']\.\.\//)
  assert.deepEqual(presentDesktopLampStatus({
    state: "idle",
    color: "#00ff00",
    connected: true,
    error: null,
    ledOff: true,
  }), {
    state: "idle",
    label: "Inactif — LED éteinte",
    color: "#888888",
    connected: true,
    error: null,
    ledOff: true,
  })
  assert.equal(presentDesktopLampStatus(undefined).label, "Indisponible")
})
