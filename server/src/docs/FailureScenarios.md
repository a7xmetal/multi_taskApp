# Failure Scenarios

## 1. Workspace Creation

- Success of workspace creation but membership fails → Rollback transaction

## 2. Authorization

- Missing JWT → 401 Unauthorized

## 3. Validation

- Empty name → 400 Bad Request

## 4. Database Errors

- DB crash mid-transaction → Nothing is created, transaction rolled back

## 5. Other edge cases

- Describe any additional scenarios

# Organization Workflow Failures

- Workspace creation succeeds but membership creation fails → rollback transaction
- Invalid X-Organization-Id or user not a member → 403 Forbidden
- Attempt to perform admin-only action as member → 403 Forbidden
