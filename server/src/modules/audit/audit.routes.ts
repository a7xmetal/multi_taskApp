import express from "express";
import { listAuditLogs } from "./audit.controller";
import { authenticate } from "../../common/middleware/authenticate";
import { attachOrganization } from "../../common/middleware/attachOrganization";
import { authorizeRole } from "../../common/middleware/authorizeRole";

const router = express.Router();
router.get(
  "/",
  authenticate,
  attachOrganization,
  authorizeRole(["OWNER", "ADMIN"]),
  listAuditLogs
);

export default router;