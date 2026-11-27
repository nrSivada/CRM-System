import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import { getSalesPerformance } from "../controllers/salesPerformance.controller.js";

const router = Router();

router.get(
  "/sales-performance",
  authenticate,
  authorizeRoles("SUPER_ADMIN"),
  getSalesPerformance
);

export default router;