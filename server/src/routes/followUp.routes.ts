import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {  completeFollowUp,} from "../controllers/followUp.controller.js";

const router = Router();

router.use(authenticate);

router.patch("/:id/complete", completeFollowUp);

export default router;