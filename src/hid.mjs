export class Orb {
  constructor(hid) {
    this.hid = hid
    this.device = undefined
    this.last = undefined
  }

  async set(color) {
    try {
      const devices = await this.hid.devicesAsync()
      const match = devices.find((device) =>
        device.vendorId === 0x04d8 && device.productId === 0xf372 &&
        device.product?.toUpperCase().includes("LUXAFOR ORB") && device.path)
      if (!match) throw new Error("Luxafor Orb not found")
      if (this.device && this.path !== match.path) await this.close()
      if (!this.device) {
        this.device = await this.hid.HIDAsync.open(match.path)
        this.path = match.path
      }
      const key = color.join(",")
      if (key !== this.last) {
        await this.device.write([0, 1, 255, ...color, 0, 0, 0])
        this.last = key
      }
    } catch (error) {
      await this.close()
      throw error
    }
  }

  async close() {
    const device = this.device
    this.device = undefined
    this.path = undefined
    this.last = undefined
    if (device) {
      try { await device.close() } catch {}
    }
  }
}
