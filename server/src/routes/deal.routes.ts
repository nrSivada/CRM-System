import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
  getAllDeals,
  updateDealStage,
} from "../controllers/deal.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", authorizeRoles("SALES", "SUPER_ADMIN"), getAllDeals);

router.patch("/:id/stage", authorizeRoles("SALES"), updateDealStage);

export default router;