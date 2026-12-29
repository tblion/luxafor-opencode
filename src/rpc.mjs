import { Rpc } from "@opencode/plugin/rpc"

const statusSchema = {
  type: "object",
  properties: {
    state: { type: "string", enum: ["attention", "working", "idle", "unavailable"] },
    color: { type: "string" },
    connected: { type: "boolean" },
    error: { type: ["string", "null"] },
    ledOff: { type: "boolean" },
  },
  required: ["state", "color", "connected", "error", "ledOff"],
  additionalProperties: false,
}

const emptyObject = { type: "object", additionalProperties: false }

export const LuxaforOrb = Rpc.define({
  id: "luxafor-orb",
  methods: {
    status: {
      input: emptyObject,
      output: statusSchema,
    },
  },
  events: {
    status: { schema: statusSchema },
  },
})
