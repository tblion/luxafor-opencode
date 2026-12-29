import { readFile } from "node:fs/promises"
import { test } from "node:test"
import assert from "node:assert/strict"

test("la barre latérale lit l'objet réactif sans l'appeler comme une fonction", async () => {
  const source = await readFile(new URL("../tui.tsx", import.meta.url), "utf8")
  assert.match(source, /const current = status\s*(?:\r?\n|;)/)
  assert.doesNotMatch(source, /\bstatus\s*\(\s*\)/)
})
