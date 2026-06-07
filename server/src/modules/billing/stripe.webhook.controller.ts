import { Request, Response } from "express";
import { stripe } from "./stripe.service";
import { OrganizationSubscription } from "./subscription.model";

export async function stripeWebhookHandler(req: Request, res: Response) {
   const sig = req.headers["stripe-signature"] as string;

   let event;

   try {
      event = stripe.webhooks.constructEvent(
         req.body,
         sig,
         process.env.STRIPE_WEBHOOK_SECRET!,
      );
   } catch (err) {
      return res.status(400).send(`Webhook Error`);
   }

   switch (event.type) {
      case "checkout.session.completed": {
         const session = event.data.object as any;

         const subscription = await stripe.subscriptions.retrieve(
            session.subscription,
         );

         const customer = await stripe.customers.retrieve(
            session.customer as string,
         );

         const organizationId = (customer as any).metadata.organizationId;

         await OrganizationSubscription.updateOne(
            { organizationId },
            {
               stripeSubscriptionId: subscription.id,
               plan: "PRO",
               status: subscription.status === "active" ? "ACTIVE" : "PAST_DUE",
               currentPeriodEnd: new Date(
                  subscription.current_period_end * 1000,
               ),
            },
         );

         break;
      }

      case "customer.subscription.updated": {
         const subscription = event.data.object as any;

         await OrganizationSubscription.updateOne(
            { stripeSubscriptionId: subscription.id },
            {
               status:
                  subscription.status === "active"
                     ? "ACTIVE"
                     : subscription.status === "past_due"
                        ? "PAST_DUE"
                        : "CANCELED",
               currentPeriodEnd: new Date(
                  subscription.current_period_end * 1000,
               ),
            },
         );

         break;
      }

      case "customer.subscription.deleted": {
         const subscription = event.data.object as any;

         await OrganizationSubscription.updateOne(
            { stripeSubscriptionId: subscription.id },
            {
               status: "CANCELED",
               plan: "FREE",
               currentPeriodEnd: new Date(),

            },
         );

         break;
      }

      case "invoice.payment_failed": {
         const invoice = event.data.object as any;
         await OrganizationSubscription.updateOne(
            { stripeCustomerId: invoice.customer },
            {
               status: "PAST_DUE",
            }
         )
         break;
      }
   }

   res.json({ received: true });
}
