# Architecture & Design Decisions

## Decision: Shared DB with workspaceId

- **Why:** Simpler ops, industry standard
- **Alternatives:** DB per tenant (rejected due to complexity)

---

## Decision: Role stored on membership

- **Why:** Users can belong to multiple workspaces with different roles
- **Alternatives:** Role on user (rejected)

---

## Decision: Workspace-level billing

- **Why:** Teams pay, users change
- **Alternatives:** User-level subscriptions (rejected)

---

## Decision: Backend-only authorization

- **Why:** Frontend is not secure
- **Alternatives:** UI-only checks (rejected)

## Decision: Assign-Roles
- Only admins can assign others
- Members can only assign users at your level or below


n:


The Missing Invariant (Subtle but Real)
You never checked this:

///////Is the creator allowed to assign THIS user?

Right now you check:

creator is ADMIN / OWNER (middleware)

assigned user is org member

But you do not check:

self-assignment rules

role hierarchy rules

This is okay for v1, but must be documented as a known limitation.

This is where systems usually break later.