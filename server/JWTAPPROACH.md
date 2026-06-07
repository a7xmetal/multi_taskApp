Option A (simpler, but limited)
{
"userId": "123",
"organizationId": "456",
"role": "ADMIN"
}

Option B (more flexible, senior choice)
{
"userId": "123"
}

Then:
Organization resolved via middleware
Membership fetched from DB

⚠️ Important tradeoff
Option A = faster, but risky when switching orgs
Option B = safer, but extra DB lookup

1️⃣ JWT approach — B ✅ (Correct choice)
Senior-level explanation (this is what you should say in interviews)

I choose Option B, where the JWT contains only the userId.
Organization context and role are resolved on each request via the membership table.

This avoids stale authorization data, supports organization switching without re-issuing tokens, and reduces security risk if roles or memberships change.

Why Option A is dangerous:
User switches org → token is wrong
Role changes → token is wrong
User removed from org → token still valid

Option B avoids all of that.

🔥 This is a senior design decision.

2️⃣ How will a user switch organizations?
Correct SaaS pattern (important)
Step-by-step flow

1User logs in once
2User belongs to multiple organizations
3Frontend shows organization switcher
4User selects active organization
5Frontend sends:
X-Organization-Id header
or
/organizations/:orgId/\* routes
6Backend:
verifies membership
attaches org context to request
No logout. No re-login.

Example (clean)
GET /projects
X-Organization-Id: org_123
Authorization: Bearer <token>

Backend:
token → userId
orgId → from header
verify membership
proceed
