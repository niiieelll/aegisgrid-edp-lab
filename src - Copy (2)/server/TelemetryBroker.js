// Lessons 20 and 21: Node.js ingestion worker
const EventEmitter = require("events");

/** Validates sensor packets and emits topic events. */
class TelemetryBroker extends EventEmitter {
  /**
   * @param {number} criticalThreshold readings at or above this are critical
   */
  constructor(criticalThreshold = 80) {
    super();
    this.criticalThreshold = criticalThreshold;
    this.attachFallback();
  }

  /** Default error handler so bad packets never crash the process. */
  attachFallback() {
    this.on("error", error => console.error(`[TelemetryBroker] ${error.message}`));
  }

  /**
   * @param {{sensorId: string, reading: number, unit: string}} packet
   * @returns {boolean} true if the packet was accepted
   */
  ingestPacket(packet) {
    const valid = packet
      && typeof packet.sensorId === "string" && packet.sensorId.trim() !== ""
      && Number.isFinite(packet.reading)
      && typeof packet.unit === "string" && packet.unit.trim() !== "";
    if (!valid) {
      this.emit("error", new TypeError("Invalid packet: sensorId, reading and unit are required"));
      return false;
    }
    this.emit(packet.reading >= this.criticalThreshold ? "telemetry:critical" : "telemetry:normal", packet);
    return true;
  }

  /**
   * Sends a packet to a remote endpoint.
   * @param {string} url
   * @param {object} packet
   */
  async forwardPacket(url, packet) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(packet)
    });
    if (!response.ok) throw new Error(`Forwarding failed with status ${response.status}`);
    return response.json();
  }

  /** Lesson 21: clear all listeners. */
  shutdown() {
    this.removeAllListeners();
  }
}

module.exports = { TelemetryBroker };

// Demo: node src/server/TelemetryBroker.js
if (require.main === module) {
  const broker = new TelemetryBroker();
  broker.on("telemetry:critical", p => console.log("CRITICAL", p));
  broker.on("telemetry:normal", p => console.log("NORMAL", p));
  broker.ingestPacket({ sensorId: "S1", reading: 95, unit: "C" });
  broker.ingestPacket({ sensorId: "S2", reading: 25, unit: "C" });
  broker.ingestPacket(null);
  broker.shutdown();
}
