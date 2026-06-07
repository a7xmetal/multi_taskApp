export type PlanName = "FREE" | "PRO";

interface PlanLimits {
   maxProjects: number;
   maxMembers: number;
}

interface PlanConfig {
   name: PlanName;
   limits: PlanLimits;
   rateLimit: {
      window: number;
      maxRequests: number;
   };
}

export const PLANS: Record<PlanName, PlanConfig> = {
   FREE: {
      name: "FREE",
      limits: {
         maxProjects: 3,
         maxMembers: 5,
      },
      rateLimit: {
         window: 60,
         maxRequests: 100,
      },
   },
   PRO: {
      name: "PRO",
      limits: {
         maxProjects: 50,
         maxMembers: 100,
      },
      rateLimit: {
         window: 60,
         maxRequests: 1000,
      },
   },
};

//###  Why this design?

// Plans are static
// Easy to expand later
// No DB lookup required
// Clean TypeScript typing
