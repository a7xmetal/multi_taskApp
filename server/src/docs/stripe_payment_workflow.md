# SaaS Upgrade & Stripe Billing Flow

## 1. User Action

- User clicks "Upgrade to PRO" in the frontend.

## 2. Backend Creates Checkout

- Backend tells Stripe: "This customer wants to pay for this subscription."
- Stripe generates a secure payment page URL.

## 3. Frontend Redirect

- Frontend redirects the user to the Stripe payment page.
- User enters card details and confirms payment.

## 4. Stripe Processes Payment

- Stripe automatically:
   - Creates a subscription for the customer
   - Generates the first invoice
   - Charges the card
   - Handles retries if payment fails
   - Sends webhook events to your backend

## 5. Backend Receives Webhook

- Backend listens to Stripe webhooks like:
   - `checkout.session.completed`
   - `invoice.paid`
   - `invoice.payment_failed`
- Updates your database (`OrganizationSubscription`) with:
   - Plan
   - Status (ACTIVE, PAST_DUE, CANCELED)
   - Current period end date

## 6. Services Enforce Limits

- All feature limits are enforced by your backend services.
- Only the DB subscription record is trusted for access control.
- If status is ACTIVE and current period is valid → access granted.
- If status is PAST_DUE or period expired → access restricted.

## 7. FREE Plan

- When a new organization is created, they get the FREE plan by default.
- No Stripe payment is required.
- Limits are enforced in the same way as paid plans.
