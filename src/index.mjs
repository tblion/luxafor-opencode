import { createRunner } from "./runner.mjs"
import { Orb } from "./hid.mjs"
import { createShared } from "./shared.mjs"
import { LuxaforOrb } from "./rpc.mjs"
import { OpenCode } from "@opencode/client"
import { Service } from "@opencode/client/service"
import { assertServiceProcess } from "./service.mjs"

const KEY = Symbol.for("opencode-luxafor-orb.shared")
const unavailable = { state: "unavailable", color: "#888888", connected: false, error: null, ledOff: false }

function sharedRunner(options) {
  return createShared((publish) => {
    let stopped = false
    let stopRunner
    let timer
    let starting = Promise.resolve()
    const start = () => {
      starting = (async () => {
        try {
          const endpoint = await Service.discover()
          if (!endpoint) throw new Error("OpenCode service indisponible")
          const client = OpenCode.make({ baseUrl: endpoint.url, headers: Service.headers(endpoint) })
          assertServiceProcess(await client.server.info(), process.pid)
          const hid = await import("node-hid")
          if (stopped) return
          stopRunner = createRunner(client, options, () => new Orb(hid), publish)
        } catch (error) {
          if (stopped) return
          publish({ ...unavailable, error: String(error.message) })
          timer = setTimeout(start, 5000)
          timer.unref?.()
        }
      })()
    }
    start()
    return async () => {
      stopped = true
      clearTimeout(timer)
      await starting
      await stopRunner?.()
    }
  })
}

export default {
  id: "luxafor-orb",
  async setup(ctx) {
    const options = ctx.options ?? {}
    const shared = options.enabled === false ? null : (globalThis[KEY] ??= sharedRunner(options))
    const registration = await ctx.rpc.register(LuxaforOrb, {
      status: async () => shared?.status() ?? unavailable,
    })
    const release = shared?.acquire((status) => {
      void registration.events.emit("status", status).catch((error) => console.error("[luxafor-orb] RPC:", error.message))
    })
    return async () => {
      await release?.()
      if (shared?.empty() && globalThis[KEY] === shared) delete globalThis[KEY]
      await registration.dispose()
    }
  },
}
