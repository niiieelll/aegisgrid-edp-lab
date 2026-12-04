// Lesson 19: domain model with no DOM or view references
const EVENTS = Object.freeze({
  ALERT_TRIGGERED: "alert:triggered",
  ALERT_RESOLVED: "alert:resolved"
});

/** Stores active incidents and announces changes. */
class AlertStateModel extends EventTarget {
  constructor() {
    super();
    /** @type {Map<string, object>} */
    this.alerts = new Map();
  }

  /**
   * Saves an incident and dispatches "alert:triggered".
   * @param {string} incidentId
   * @param {string} severity
   * @param {string} message
   */
  triggerAlert(incidentId, severity, message) {
    if (!incidentId) throw new TypeError("incidentId is required");
    const detail = { incidentId, severity, message, timestamp: Date.now() };
    this.alerts.set(incidentId, detail);
    this.dispatchEvent(new CustomEvent(EVENTS.ALERT_TRIGGERED, { bubbles: true, detail }));
  }

  /**
   * Removes an incident and dispatches "alert:resolved".
   * @param {string} incidentId
   */
  resolveAlert(incidentId) {
    if (!this.alerts.delete(incidentId)) return;
    this.dispatchEvent(new CustomEvent(EVENTS.ALERT_RESOLVED, { bubbles: true, detail: { incidentId } }));
  }
}

if (typeof module !== "undefined") module.exports = { AlertStateModel, EVENTS };
else Object.assign(window, { AlertStateModel, EVENTS });
