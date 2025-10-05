# API Contract (Initial Draft)

Base URL: `/api`

## Auth
POST /auth/login
- body: { username: string, password: string }
- returns: { token: string, role: 'dispatcher' | 'driver', userId: string }
GET /auth/me (Bearer token)
- returns: { userId, role }

## Jobs
GET /jobs?status=&driverId=
GET /jobs/:id
POST /jobs
- body: {
  customerId: string,
  pickupLocation: string,
  dropoffLocation: string,
  vehicle: { registration: string, make?, model?, colour?, drivable? },
  instructions?,
  notifyStrategy?: 'auto' | 'sms' | 'email' | 'none',
  notifyCustomerOn?: JobLifecycleEvent[],
  billableIfCancelled?: boolean
}
PATCH /jobs/:id (partial updates: instructions, locations, vehicle details, notify preferences)
POST /jobs/:id/assign { driverId, truckId }
POST /jobs/:id/status { toStatus }
POST /jobs/:id/cancel { reason: CancellationReason, billableIfCancelled? }
POST /jobs/:id/note { note: string }

## Drivers
GET /drivers
PATCH /drivers/:id/availability { availability }
POST /drivers/:id/activate-truck { truckId }
GET /drivers/:id/jobs?active=true

## Trucks
GET /trucks
PATCH /trucks/:id/location { location }

## Customers
GET /customers?query=
POST /customers { name, contactEmail, contactPhone?, preferredNotification? }
GET /customers/:id
PATCH /customers/:id

## System
GET /health

## Error Response Shape
{ error: string, code?: string, details?: any }

## Status Transitions
Draft graph: draft -> assigned -> enroute -> on_scene -> towing -> completed.
Cancelled allowed from any non-terminal except completed/cancelled.

## Notification Rules (Phase 1)
- On create: determine channel (notifyStrategy or customer default) store in audit meta.
- On status change: if status in job.notifyCustomerOn => push notification event.

## Audit Events Action Types
create, update, assign, status_change, cancel, note_add

## Future Extensions
- Realtime via WebSocket/SSE for jobs and driver location.
- Postgres persistence.
- ETA optimization & AI-based driver assignment scoring.
