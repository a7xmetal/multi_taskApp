# Goal

- FREE plan by default
- Plan model
- OrganizationSubscription model
- Limit enforcement
- Enforce project limit in project service

# PHASE 1 ARCHITECTURE

We are building:

- Plan configuration (static definition of limits)
- OrganizationSubscription model (DB source of truth)
- Helper to get subscription
- Helper to enforce limits
- Integration into Project creation service
- No Stripe yet.
- Stripe comes in Phase 2.
