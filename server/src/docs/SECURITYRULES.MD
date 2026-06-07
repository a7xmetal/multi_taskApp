# Org-Scoped Security Rules

- Only authenticated users can create organizations
- Role OWNER is assigned by backend; client cannot set role
- Membership verification is required for all org-scoped routes
- All sensitive actions must check user role before performing operation

# TASKS RULES

- task must belong to project AND org
- project must belong to org
- assigned user must be org member
