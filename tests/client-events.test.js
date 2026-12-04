const test = require("node:test");
const assert = require("node:assert");
const { AlertStateModel, EVENTS } = require("../src/client/AlertStateModel.js");
const { IncidentWidget } = require("../src/client/IncidentWidget.js");

// Minimal fake DOM
const el = () => ({
  children: [], attrs: {}, textContent: "",
  appendChild(c) { this.children.push(c); c.parent = this; },
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this); },
  setAttribute(k, v) { this.attrs[k] = v; },
  addEventListener() {}
});
const doc = { createElement: el };

test("triggerAlert dispatches synchronously with detail and bubbles", () => {
  const model = new AlertStateModel();
  let seen;
  model.addEventListener(EVENTS.ALERT_TRIGGERED, e => { seen = e; });
  model.triggerAlert("A1", "critical", "Flood");
  assert.strictEqual(seen.bubbles, true);
  assert.strictEqual(seen.detail.incidentId, "A1");
  assert.ok(seen.detail.timestamp);
});

test("resolveAlert carries the resolved ID", () => {
  const model = new AlertStateModel();
  let id;
  model.addEventListener(EVENTS.ALERT_RESOLVED, e => { id = e.detail.incidentId; });
  model.triggerAlert("A1", "warning", "x");
  model.resolveAlert("A1");
  assert.strictEqual(id, "A1");
});

test("synthetic event with preventDefault spy", t => {
  const model = new AlertStateModel();
  const event = new CustomEvent("operator:submit", { cancelable: true });
  const spy = t.mock.method(event, "preventDefault");
  model.addEventListener("operator:submit", e => e.preventDefault());
  model.dispatchEvent(event);
  assert.strictEqual(spy.mock.callCount(), 1);
});

test("destroy() stops later handler execution", t => {
  const model = new AlertStateModel();
  const spy = t.mock.method(IncidentWidget.prototype, "renderAlert");
  const status = el();
  const widget = new IncidentWidget(model, el(), status, doc);
  model.triggerAlert("A1", "critical", "x");
  assert.strictEqual(status.attrs.role, "alert");
  widget.destroy();
  model.triggerAlert("A2", "critical", "y");
  assert.strictEqual(spy.mock.callCount(), 1);
});
