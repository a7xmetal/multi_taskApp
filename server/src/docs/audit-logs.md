# Audit Logs

## Purpose

Audit Logs record important actions performed inside an organization.
They are used for:

- Security auditing
- Admin visibility
- Historical tracking
- Debugging user actions

Audit logs are **append-only** and **read-only**.

---

## Design Principles

- No direct coupling to domain schemas (Task, Project, User)
- Centralized write logic
- Organization-scoped data
- Flexible metadata
- Admin-only read access

---

## Data Model

### AuditLog Schema

<!-- ```ts
organizationId: ObjectId   // Organization where action occurred
actorId: ObjectId          // User who performed the action
action: string             // e.g. "task.created"
entity: {
  type: "TASK" | "PROJECT" | "USER"
  id: ObjectId
}
metadata?: Record<string, any>
createdAt: Date``` -->

action is a semantic string, not an enum
entity allows reuse across different domains
metadata stores contextual data without schema changes

## Write Flow

Audit logs must never be created directly inside controllers or services.
All writes go through the Audit Service.

Business Service
↓
createAuditLog()
↓
AuditLog Collection

## Audit Service

Location: eg: src/modules/audit/audit.service.ts

## API

createAuditLog({
organizationId,
actorId,
action,
entity,
metadata
})
Why a Service Layer?

- Single place to change behavior
- Easy to introduce queues or async logging
- Keeps business services clean
- Prevents duplicate logic

Emitting Audit Events
Example: Task Creation

Location: task.service.ts
await createAuditLog({
organizationId,
actorId: createdBy,
action: "task.created",
entity: {
type: "TASK",
id: task.\_id,
},
metadata: {
projectId,
assignedTo,
status,
},
});
Rules:
Audit logging is a side effect
Failure to log should not break business logic
Metadata should be minimal and relevant

## Access Control

- OWNER
- ADMIN
- Members are not allowed to access audit logs.

# Asynchronous Audit Logging (BullMQ)

      Why Async?
      Audit logging was originally synchronous:
      - await createAuditLog(...)

      This caused problems:
        - Slows down API requests
        - Audit failure could fail the business request
        - Poor scalability under load
      Audit logs are side effects, not core business logic.

      //Decision:
      Audit logs are written asynchronously using a queue.
        - API requests return immediately
        - Logs are processed in background
        - Automatic retries on failure
        - Same mechanism can support webhooks later
      This improves reliability and performance.


      //High-Level Flow
                API Request
                  ↓
                Business Service
                  ↓
                enqueueAuditLog()   // fast, non-blocking
                  ↓
                HTTP response sent

                --------------------
                Background Worker
                  ↓
                process audit job
                  ↓
                persist to database

            //Technology Choice
            - BullMQ → job queue
            - Redis → queue backend
            - MongoDB → audit storage


            BullMQ was chosen for:
            - Retries
            - Backoff strategies
            - Worker separation
            - Horizontal scalabiliy


            //Write Rules (Updated)
          - Services must call enqueueAuditLog, not DB writes
          - Queue failures must not affect business logic
          - Audit worker runs as a separate process
          - Logs are eventually consistent

          //Operational Note
          - Audit workers must be running separately:
                  npm run worker:audit
          - If workers are down, audit logs will queue and retry.

          Audit logging is:
          - Asynchronous
          - Non-blocking
          - Failure-tolerant
          - Production-safe
