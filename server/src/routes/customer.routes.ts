import { Router } from "express";

import {
  getAllCustomers,
  getSalesTeam,
  sendCustomerEmail,
} from "../controllers/customer.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.get("/", authenticate, authorizeRoles("SALES", "SUPER_ADMIN"), getAllCustomers);

router.get("/sales-team", authenticate, authorizeRoles("SUPER_ADMIN"), getSalesTeam);
router.post("/send-email", authenticate, authorizeRoles("SUPER_ADMIN"), sendCustomerEmail);

export default router;