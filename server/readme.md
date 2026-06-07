Important rule

Billing ≠ Organization

Billing changes often. Keep it separate.

Ownership should be derived from memberships.

users

- id
- email
- password
- createdAt

organizations

- id
- name
- ownerId
  -plan(like: free/pro)
  -status(active)

memberships
id
userId
organizationId
userRole

projects
id
name
createdBy

tasks
id
assignTo
assignBy
projectId

subsciptions
id
organizationId
stripeCustomerId
stripeSubscriptionId
status

<!-- above improved verion -->

users

- id
- email (unique)
- passwordHash
- isEmailVerified
- status (active | suspended)
- createdAt

organizations

- id
- name
- status (active | suspended)
- createdAt

memberships

<!-- This must be atomic (transaction). -->

- id
- userId
- organizationId
- role (OWNER | ADMIN | MEMBER)
- status (INVITED | ACTIVE)
- createdAt
  🔐 CRITICAL RULE

(userId + organizationId) must be unique
This prevents duplicate memberships.

<!-- // -->

Critical bug
❌ No organizationId

This breaks multi-tenancy.

Fixed version
projects///////

- id
- organizationId
- name
- createdBy (userId)
- createdAt
  Every business table MUST have organizationId.

tasks

- id
- organizationId
- projectId
- title
- description
- assignedTo (userId)
- assignedBy (userId)
- status (TODO | IN_PROGRESS | DONE)
- createdAt

subscriptions

- id
- organizationId
- plan (FREE | PRO)
- stripeCustomerId
- stripeSubscriptionId
- status (ACTIVE | PAST_DUE | CANCELED)
- currentPeriodEnd
- createdAt
