import { Request, Response, NextFunction } from "express";

import { getOrgSubscription } from "../../modules/billing/subscription.service";
import { redis } from "../../queues/redis";

export const rateLimitPerOrg = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const org = req.organization;

        if (!org) {
            return res.status(400).json({ message: "Organization context missing" });
        }

        const { subscription, planConfig } = await getOrgSubscription(org.id);

        const { window, maxRequests } = planConfig.rateLimit;

        const key = `rate_limit:${org.id}`;

        const current = await redis.incr(key);

        // Set expiry only on first request
        if (current === 1) {
            await redis.expire(key, window);
        }

        if (current > maxRequests) {
            return res.status(429).json({
                message: "Too many requests. Upgrade plan for higher limits.",
            });
        }

        next();
    } catch (error: any) {
        return res.status(500).json({ message: error.message });
    }
};