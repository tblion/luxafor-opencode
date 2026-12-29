export function createShared(start) {
  const listeners = new Set()
  let stop
  let closing
  let status = { state: "unavailable", color: "#888888", connected: false, error: null }
  const publish = (next) => {
    status = next
    for (const listener of listeners) listener(next)
  }
  return {
    status: () => status,
    empty: () => listeners.size === 0,
    acquire(listener) {
      listeners.add(listener)
      if (!stop && !closing) stop = start(publish)
      let released = false
      return async () => {
        if (released) return
        released = true
        listeners.delete(listener)
        if (!listeners.size && stop) {
          const previous = stop
          stop = undefined
          closing = Promise.resolve(previous())
          try {
            await closing
          } finally {
            closing = undefined
            status = { state: "unavailable", color: "#888888", connected: false, error: null }
            if (listeners.size && !stop) stop = start(publish)
          }
        }
      }
    },
  }
}
