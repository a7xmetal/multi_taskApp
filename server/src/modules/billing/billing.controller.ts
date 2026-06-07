import { Request, Response } from "express";
import { createCheckoutSession } from "./billing.service";

export async function upgradeToPro(req: Request, res: Response) {
   const { organizationId } = req.body;

   if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
   }

   const checkoutUrl = await createCheckoutSession(
      organizationId,
      req.user.email,
   );

   res.json({ url: checkoutUrl });
}
