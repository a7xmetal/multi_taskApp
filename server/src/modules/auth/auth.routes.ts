import express from "express";
import { loginUser, registerUser, myProfile } from "./auth.controller";
import { authenticate } from "../../common/middleware/authenticate";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", authenticate, myProfile);


export default router;
