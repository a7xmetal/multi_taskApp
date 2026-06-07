# Webhook System — Simple Documentation

## 1. Overview

Webhooks allow our system to notify external systems when important events happen inside an organization. Instead of external systems repeatedly checking for updates, we automatically send them an HTTP request when something changes.

Example events:

- `task.created`
- `task.status_changed`
- `project.created`

When one of these events occurs, we send a `POST` request to the organization’s configured webhook URL.

## 2. Goals

Our webhook system is designed to be:

- Organization-scoped
- Event-based
- Asynchronous
- Retryable
- Secure
- Reusable (based on audit events)

## 3. High-Level Architecture

### Request Flow

1. An API action occurs (e.g., create task).
2. The system:
   - Enqueues an audit log job.
   - Enqueues a webhook job (if subscribed).
3. The API responds immediately to the user.

No external HTTP calls are made during the request lifecycle.

### Background Flow

1. A worker listens to the Redis queue.
2. When a webhook job appears:
   - It reads the payload.
   - Sends an HTTP `POST` request to the customer’s webhook URL.
3. If the request fails:
   - The job is retried automatically using exponential backoff.

## 4. Organization Scope

Each webhook belongs to a specific organization.

- Organization A receives only its events.
- Organization B receives only its events.
- There is no cross-organization data exposure.

Webhooks are always filtered by `organizationId`.

## 5. Event-Based System

Webhooks are triggered by specific events.

If a webhook subscribes to `task.created`, it will only receive that event.

This ensures:

- Clear event contracts
- Predictable behavior
- No unnecessary notifications

## 6. Asynchronous Processing

Webhook delivery is handled asynchronously.

Why?

- External systems may be slow.
- External systems may be down.
- We do not want API requests to fail due to webhook issues.

Flow:
API request → enqueue job → return response  
Worker → sends webhook in background

## 7. Retry Strategy

If webhook delivery fails:

- The job is retried automatically.
- Retries use exponential backoff.

After maximum attempts, the job can be:

- Logged
- Stored for inspection
- Moved to a failed queue (optional)

This ensures reliability.

## 8. Reuse of Audit Events

Webhook events reuse the same events generated for audit logging.

This means:

- No duplicate event system
- No parallel logic
- Single source of truth

Flow:
Action → Audit event → Webhook job (based on same event)

This keeps the system clean and maintainable.

## 9. Security (Signature Verification)

Each webhook request includes a signature header.

Example:
`X-Signature: <hash>`

The signature is generated using:
`HMAC(payload + organization_secret)`

The receiving system must:

1. Recompute the signature.
2. Compare it with the header.
3. Reject the request if it does not match.

This ensures:

- The request is authentic.
- The payload was not modified.
- The webhook was sent by our system.

## 10. Summary

Our webhook system:

- Is scoped per organization
- Is triggered by defined events
- Runs asynchronously
- Retries automatically
- Reuses audit events
- Is secured with signature verification

It is designed to be fast, reliable, scalable, and secure.

## Webhook Delivery Rules

1. **Create delivery record before sending**
   - Always create a `WebhookDelivery` entry before making the HTTP request.
   - Initialize with:
      - `attempts = 1`
      - `status = FAILED` (assume failure by default)

2. **Retries update the same record**
   - Do NOT create new delivery records for retries.
   - On each retry:
      - Increment `attempts`
      - Update `lastError` and/or `responseStatus`

3. **Only 2xx responses are successful**
   - HTTP status `200–299` → `SUCCESS`
   - Any other response → `FAILED` and retry
