import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./modules/auth/auth.routes";
import organizationRoutes from "./modules/organizations/organization.routes";
import projectRoutes from "./modules/project/project.routes";
import taskRoutes from "./modules/tasks/task.routes";
import auditRoutes from "./modules/audit/audit.routes";

import webhookRoutes from "./webhooks/webhook.routes";
import { stripeWebhookHandler } from "./modules/billing/stripe.webhook.controller";

const app = express();

app.use(
   cors({
      origin:
         process.env.NODE_ENV === "production" ? process.env.CORS_ORIGIN : true,
      credentials: true,
   }),
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/projects/:projectId/tasks", taskRoutes);
app.use("/api/v1/audit-logs", auditRoutes);
app.use("/api/v1/webhooks", webhookRoutes);
app.post(
   "/api/webhooks/stripe",
   express.raw({ type: "application/json" }),
   stripeWebhookHandler,
);

export { app };
