import plugin from "@opencode/plugin"
import ui from "@opencode/ui"
import { presentDesktopLampStatus, unavailableDesktopLampStatus } from "./status.js"

type LampStatus = {
  state: "attention" | "working" | "idle" | "unavailable"
  color: string
  connected: boolean
  error: string | null
  ledOff: boolean
}

export default plugin.defineWindow((context) => {
  const server = context.GetService("Server")
  const changed = context.CreateSignal()
  let status = unavailableDesktopLampStatus()
  let revision = 0

  const updateStatus = (value: LampStatus | undefined) => {
    revision++
    status = presentDesktopLampStatus(value)
    changed.Fire()
  }

  const refreshStatus = async () => {
    const requestRevision = revision
    try {
      const response = await server.RpcAsync("luxafor-orb", "status", {})
      if (requestRevision !== revision) return
      updateStatus(response.ok ? response.json : {
        state: "unavailable",
        color: "#888888",
        connected: false,
        error: response.error ?? null,
        ledOff: false,
      })
    } catch (error: unknown) {
      if (requestRevision !== revision) return
      updateStatus({
        state: "unavailable",
        color: "#888888",
        connected: false,
        error: String(error instanceof Error ? error.message : error),
        ledOff: false,
      })
    }
  }

  server.OnEvent("rpc.luxafor-orb.status").Connect((event) => updateStatus(event.data))
  server.Connected.Connect((connected) => {
    if (connected) {
      void refreshStatus()
    } else {
      updateStatus({
        state: "unavailable",
        color: "#888888",
        connected: false,
        error: null,
        ledOff: false,
      })
    }
  })
  void refreshStatus()

  context.AddSlot({
    id: "status",
    at: "sidebar.section",
    render: (view) => view.Memo(
      "luxafor-orb-status",
      `${changed.Version()}:${server.IsLive()}`,
      () => ui.col(
        { w: "full", px: 12, py: 8, fill: "surface-1" },
        [
          ui.row({ gap: 8, align: "center" }, [
            ui.text("●", { color: ui.hex(status.color), size: 16 }),
            ui.text("Luxafor Orb", { color: "text-base", weight: "semibold" }),
          ]),
          ui.text(status.label, { color: "text-weak" }),
          ...(status.error ? [ui.text(status.error, { color: "status-danger" })] : []),
        ],
      ),
    ),
  })
})
