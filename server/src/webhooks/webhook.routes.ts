import express from "express";
import { authenticate } from "../common/middleware/authenticate";
import { attachOrganization } from "../common/middleware/attachOrganization";
import { authorizeRole } from "../common/middleware/authorizeRole";
import {
   createWebHook,
   listWebhooks,
   deleteWebHook,
} from "./webhook.controller";

const router = express.Router();

router.post(
   "/",
   authenticate,
   attachOrganization,
   authorizeRole(["ADMIN", "OWNER"]),
   createWebHook,
);
router.get(
   "/",
   authenticate,
   attachOrganization,
   authorizeRole(["ADMIN", "OWNER", "MEMBER"]),
   listWebhooks,
);

router.delete(
   "/:id",
   authenticate,
   attachOrganization,
   authorizeRole(["ADMIN", "OWNER"]),
   deleteWebHook,
);

export default router;
