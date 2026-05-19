# GARBIGO Professional Waste Management Plan

This plan maps the project to a real municipal/private garbage collection workflow while keeping the current app focused and maintainable.

## Role Model

| Role | Included Now | Removed / Avoided |
| --- | --- | --- |
| Citizen / User | Pickup requests, history, complaint submission, notifications, profile, rewards | Public admin signup, localStorage-only pickup records |
| Garbage Collector | Assigned jobs, route queue, pickup status updates, proof/missed reporting, assigned complaints | Collector access to citizen/admin dashboards |
| Admin / Municipality | Dispatch operations, user management, complaint monitoring, activity audit, profile | Admin using citizen/collector pages as the primary workflow |

## Core Workflow Implemented

1. Citizen registers and logs in.
2. Citizen submits a pickup with waste type, date, time slot, address, and estimated weight.
3. System creates a MongoDB pickup ticket and auto-assigns the least-loaded active collector when available.
4. Collector sees assigned pickups, route queue, customer details, and pickup actions.
5. Collector can start a pickup, complete it with proof notes/images, or report it as missed.
6. Citizen receives in-app notification records and email notifications when SMTP is enabled.
7. Citizen can submit complaints for missed pickups, overflowing bins, illegal dumping, worker issues, or other service problems.
8. Admin monitors operations, assigns complaints, resolves issues, and reviews activity logs.
9. Completed pickups create reward point transactions so important activity is stored as data, not just shown as alerts.

## New Persistent Records

- `PickupRequest`: lifecycle, assignment, missed reason, proof images, estimated weight/type.
- `Complaint`: category, priority, status, SLA due date, assignment, resolution.
- `Notification`: in-app notification records for auth, pickup, assignment, complaint, and system events.
- `ActivityLog`: audit trail for signup, login, pickup, assignment, and complaint actions.
- `PointTransaction`: points awarded after completed pickups.

## Intentionally Deferred Integrations

These are useful, but should not be faked in production code:

- Payments: needs a provider such as Stripe, Khalti, eSewa, or a bank integration.
- SMS/push notifications: needs provider credentials and delivery callbacks.
- Live truck tracking: needs driver mobile GPS or vehicle telematics.
- QR/RFID scanning: needs physical tags and scanner/mobile support.
- Fuel tracking: needs vehicle/fuel data source.
- True route optimization: should use a routing engine such as OSRM, GraphHopper, Google Routes, or Mapbox once API keys and service constraints are known.

The current route screen now uses real assigned pickup data and provides a sorted route queue. It avoids pretending to run a real routing engine.
