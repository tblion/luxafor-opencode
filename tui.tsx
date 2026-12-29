import { Plugin } from "@opencode/plugin/tui"
import { LuxaforOrb } from "./src/rpc.mjs"
import { createLampStatusMonitor, unavailableLampStatus } from "./src/tui-status.mjs"

export default Plugin.define({
  id: "luxafor-orb",
  setup(context) {
    const [status, updateStatus] = context.storage.memory("lamp-status", {
      initial: unavailableLampStatus(),
    })
    const writeStatus = (value) => updateStatus((draft) => Object.assign(draft, value))
    const monitor = createLampStatusMonitor()
    const controller = new AbortController()
    let unsubscribe = () => {}
    let active = true
    const markUnavailable = () => {
      if (active) writeStatus(unavailableLampStatus())
    }

    try {
      const rpc = context.client.rpc(LuxaforOrb)
      const confirmStatus = (value) => {
        if (!active) return
        const confirmed = monitor.receive(value)
        if (confirmed === undefined) return
        writeStatus(confirmed)
      }

      unsubscribe = rpc.events.on("status", (event) => confirmStatus(event.data), {
        signal: controller.signal,
      })
      rpc.status({}, { signal: controller.signal }).then(confirmStatus).catch(markUnavailable)
    } catch {
      markUnavailable()
    }

    const staleCheck = setInterval(() => {
      const expired = monitor.expire()
      if (expired) writeStatus(expired)
    }, 2000)

    const removeSlot = context.ui.slot({
      append: "sidebar.content",
      render: () => {
        const current = status
        return (
          <box flexDirection="column" paddingTop={1} paddingBottom={1}>
            <text fg={context.theme.text.base}>Luxafor Orb</text>
            <text fg={current.color}>● {current.label}</text>
            {current.error ? <text fg={context.theme.text.muted}>{current.error}</text> : null}
          </box>
        )
      },
    })
    return () => {
      active = false
      controller.abort()
      clearInterval(staleCheck)
      try {
        unsubscribe()
      } catch {
        // Le flux peut déjà être fermé par le client RPC.
      }
      removeSlot()
    }
  },
})
