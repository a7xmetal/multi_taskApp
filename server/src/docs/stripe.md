Phase 1: Internal Subscription System (No Stripe yet)

Goal:

FREE plan by default

Plan model

OrganizationSubscription model

Limit enforcement

Enforce project limit in project service

Everything fully implemented + explained.

🧠 PHASE 1 ARCHITECTURE

We are building:

Plan configuration (static definition of limits)

OrganizationSubscription model (DB source of truth)

Helper to get subscription

Helper to enforce limits

Integration into Project creation service

No Stripe yet.

STEP 1 — PLAN CONFIGURATION

We do NOT need a DB model for plans yet.

Plans rarely change.
They are configuration.

Create:

📁 modules/billing/plan.config.ts

export type PlanName = "FREE" | "PRO";

interface PlanLimits {
maxProjects: number;
maxMembers: number;
}

interface PlanConfig {
name: PlanName;
limits: PlanLimits;
}

export const PLANS: Record<PlanName, PlanConfig> = {
FREE: {
name: "FREE",
limits: {
maxProjects: 3,
maxMembers: 5,
},
},
PRO: {
name: "PRO",
limits: {
maxProjects: 50,
maxMembers: 100,
},
},
};
Why this design?

Plans are static

Easy to expand later

No DB lookup required

Clean TypeScript typing

Stripe price IDs will come later.
