const test = require("node:test");
const assert = require("node:assert");
const { TelemetryBroker } = require("../src/server/TelemetryBroker.js");

const packet = { sensorId: "S1", reading: 95, unit: "C" };

test("routes critical and normal readings", () => {
  const broker = new TelemetryBroker();
  const topics = [];
  broker.on("telemetry:critical", () => topics.push("critical"));
  broker.on("telemetry:normal", () => topics.push("normal"));
  broker.ingestPacket(packet);
  broker.ingestPacket({ ...packet, reading: 10 });
  assert.deepStrictEqual(topics, ["critical", "normal"]);
  broker.shutdown();
});

test("invalid packet emits TypeError on 'error'", () => {
  const broker = new TelemetryBroker();
  broker.removeAllListeners("error");
  let error;
  broker.on("error", e => { error = e; });
  assert.strictEqual(broker.ingestPacket({}), false);
  assert.ok(error instanceof TypeError);
  broker.shutdown();
});

test("shutdown removes all listeners", () => {
  const broker = new TelemetryBroker();
  broker.on("telemetry:normal", () => {});
  broker.shutdown();
  assert.deepStrictEqual(broker.eventNames(), []);
});

test("forwards payload on HTTP 200", async t => {
  t.mock.method(global, "fetch", async () => ({ ok: true, status: 200, json: async () => ({ saved: true }) }));
  const result = await new TelemetryBroker().forwardPacket("https://example.test", packet);
  assert.deepStrictEqual(result, { saved: true });
});

test("rejects on HTTP 500", async t => {
  t.mock.method(global, "fetch", async () => ({ ok: false, status: 500 }));
  await assert.rejects(new TelemetryBroker().forwardPacket("https://example.test", packet), /500/);
});
