# Database Schema Overview

## users

- Global user identity
- No workspace-specific data

## workspaces

- Represents a tenant/organization
- Owns data and billing

## memberships

- Links users to workspaces
- Stores role per workspace
- Unique constraint on (userId, workspaceId)

## subscriptions

- Mirrors Stripe subscription state
- One active subscription per workspace

---

## Design Rules

- Every tenant-owned table must include `workspaceId`
- Roles never live on users
- Billing data is never read directly from Stripe in app logic
