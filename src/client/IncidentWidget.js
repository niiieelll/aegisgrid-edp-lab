// Lessons 21 and 23: memory-safe, accessible, XSS-safe view
(() => {
const { EVENTS } = typeof require === "function" ? require("./AlertStateModel.js") : window;

/** Shows incident alerts inside a container. */
class IncidentWidget {
  /**
   * @param {EventTarget} model
   * @param {HTMLElement} container
   * @param {HTMLElement} statusNode
   * @param {Document} doc
   */
  constructor(model, container, statusNode, doc = document) {
    this.model = model;
    this.statusNode = statusNode;
    this.doc = doc;
    this.node = doc.createElement("ul");
    container.appendChild(this.node);
    this.items = new Map();
    // Lesson 21: cached bound references
    this._onAlert = this.renderAlert.bind(this);
    this._onResolved = this.renderResolved.bind(this);
    model.addEventListener(EVENTS.ALERT_TRIGGERED, this._onAlert);
    model.addEventListener(EVENTS.ALERT_RESOLVED, this._onResolved);
  }

  /** @param {CustomEvent} event */
  renderAlert(event) {
    const { incidentId, severity, message } = event.detail;
    this.removeItem(incidentId);
    const item = this.doc.createElement("li");
    const text = this.doc.createElement("span");
    text.textContent = `[${severity}] ${incidentId}: ${message} `; // XSS-safe
    const button = this.doc.createElement("button"); // keyboard operable
    button.type = "button";
    button.textContent = "Acknowledge / Dismiss";
    button.addEventListener("click", () => this.model.resolveAlert(incidentId), { once: true });
    item.appendChild(text);
    item.appendChild(button);
    this.node.appendChild(item);
    this.items.set(incidentId, item);
    this.announce(severity === "critical" ? "alert" : "status", `New ${severity} alert: ${incidentId}`);
  }

  /** @param {CustomEvent} event */
  renderResolved(event) {
    const { incidentId } = event.detail;
    this.removeItem(incidentId);
    this.announce("status", `Resolved: ${incidentId}`);
  }

  /** @param {string} incidentId */
  removeItem(incidentId) {
    this.items.get(incidentId)?.remove();
    this.items.delete(incidentId);
  }

  /** Lesson 23: ARIA live announcement (WCAG 4.1.3). */
  announce(role, message) {
    this.statusNode.setAttribute("role", role);
    this.statusNode.textContent = message;
  }

  /** Lesson 21: remove listeners, remove the node, release references. */
  destroy() {
    if (!this.model) return;
    this.model.removeEventListener(EVENTS.ALERT_TRIGGERED, this._onAlert);
    this.model.removeEventListener(EVENTS.ALERT_RESOLVED, this._onResolved);
    this.node.remove();
    this.items.clear();
    this.model = this.node = this.statusNode = this.doc = null;
  }
}

if (typeof module !== "undefined") module.exports = { IncidentWidget };
else window.IncidentWidget = IncidentWidget;
})();
