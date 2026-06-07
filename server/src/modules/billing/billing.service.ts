import { stripe } from "./stripe.service";
import { OrganizationSubscription } from "./subscription.model";

export async function createCheckoutSession(
   organizationId: string,
   userEmail: string,
) {
   // 1️⃣ Ensure org has Stripe customer
   let subscription = await OrganizationSubscription.findOne({
      organizationId,
   });

   let stripeCustomerId = subscription?.stripeCustomerId;

   if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
         email: userEmail,
         metadata: { organizationId },
      });

      stripeCustomerId = customer.id;

      await OrganizationSubscription.updateOne(
         { organizationId },
         { stripeCustomerId },
      );
   }

   // 2️⃣ Create checkout session
   const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
         {
            price: process.env.STRIPE_PRO_PRICE_ID!,
            quantity: 1,
         },
      ],
      success_url: `${process.env.FRONTEND_URL}/billing/success`,
      cancel_url: `${process.env.FRONTEND_URL}/billing/cancel`,
   });

   return session.url;
}
