import express from "express";

import {
   projectController,
   listProjectsController,
} from "./project.controller";
import { authenticate } from "../../common/middleware/authenticate";
import { attachOrganization } from "../../common/middleware/attachOrganization";
import { authorizeRole } from "../../common/middleware/authorizeRole";
import { rateLimitPerOrg } from "../../common/middleware/rateLimit";

const router = express.Router();

router.use(authenticate);
router.use(attachOrganization);
router.use(rateLimitPerOrg);

router.post("/", authorizeRole(["ADMIN", "OWNER"]), projectController);
router.get("/", listProjectsController);

// router.post(
//    "/",
//    authenticate,
//    attachOrganization,
//    authorizeRole(["ADMIN", "OWNER"]),
//    projectController,
// );

// router.get(
//    "/",
//    authenticate,
//    attachOrganization,
//    authorizeRole(["ADMIN", "OWNER", "MEMBER"]),
//    listProjectsController,
// );

export default router;
