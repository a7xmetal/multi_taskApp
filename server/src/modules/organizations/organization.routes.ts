import express from "express";
import { getOrganization, organization } from "./organization.controller";
import { authenticate } from "../../common/middleware/authenticate";

import { attachOrganization } from "../../common/middleware/attachOrganization";

const router = express.Router();

router.use(authenticate);
router.post("/", authenticate, organization);
router.get("/", getOrganization);

router.get("/test-org", authenticate, attachOrganization, (req, res) => {
   res.json({
      user: req.user!.email,
      org: req.organization,
   });
});


export default router;
