# AegisGrid Incident Telemetry and Alert System

## Architecture
    Sensors --> TelemetryBroker (Node EventEmitter) --> telemetry:critical / telemetry:normal / error

    Buttons --> AlertStateModel (EventTarget) --CustomEvent--> IncidentWidget --> DOM

The server and client layers are separate demos; they are not connected over a network.

## Event Contracts
| Event | Source | Payload |
|---|---|---|
| alert:triggered | AlertStateModel | detail: { incidentId, severity, message, timestamp } |
| alert:resolved | AlertStateModel | detail: { incidentId } |
| telemetry:critical | TelemetryBroker | packet (reading >= 80) |
| telemetry:normal | TelemetryBroker | packet (reading < 80) |
| error | TelemetryBroker | TypeError |

## Setup (Node.js 20 or later)
    npm test
    npm start
Open src/client/index.html in a browser for the dashboard.
