import express from "express";
import { authenticate } from "../../common/middleware/authenticate";
import { attachOrganization } from "../../common/middleware/attachOrganization";
import { authorizeRole } from "../../common/middleware/authorizeRole";
import {
   taskController,
   listTaskController,
   listSingleTaskController,
   updateTaskStatusController,
} from "./task.controller";
import { rateLimitPerOrg } from "../../common/middleware/rateLimit";

const router = express.Router({ mergeParams: true });

router.use(authenticate);
router.use(attachOrganization);
router.use(rateLimitPerOrg);

router.post("/", authorizeRole(["ADMIN", "OWNER"]), taskController);
router.get("/", listTaskController);
router.get("/:taskId", listSingleTaskController);
router.patch(
   "/:taskId/status",
   authorizeRole(["ADMIN", "OWNER", "MEMBER"]),
   updateTaskStatusController,
);


// router.post(
//    "/",
//    authenticate,
//    attachOrganization,
//    authorizeRole(["ADMIN", "OWNER"]),
//    taskController,
// );

// router.get(
//    "/",
//    authenticate,
//    attachOrganization,
//    authorizeRole(["ADMIN", "OWNER", "MEMBER"]),
//    listTaskController,
// );

// router.get(
//    "/:taskId",
//    authenticate,
//    attachOrganization,
//    authorizeRole(["ADMIN", "OWNER", "MEMBER"]),
//    listSingleTaskController,
// );

// router.patch(
//    "/:taskId/status",
//    authenticate,
//    attachOrganization,
//    authorizeRole(["ADMIN", "OWNER", "MEMBER"]),
//    updateTaskStatusController,
// );

export default router;
