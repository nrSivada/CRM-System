import { Router } from "express";
import { getAllCustomers } from "../controllers/customer.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
const router = Router();
router.get("/", authenticate, authorizeRoles("SALES", "SUPER_ADMIN"), getAllCustomers);
export default router;
