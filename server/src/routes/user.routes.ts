import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {  createSalesUser,  getAllSalesUsers,  getSalesUsersList,  updateSalesUser,  deleteSalesUser,  changeSalesPassword,  updateSalesStatus,} from "../controllers/user.controller.js";

const router = Router();

router.use(authenticate, authorizeRoles("SUPER_ADMIN"));

router.post("/", createSalesUser);

router.get("/", getAllSalesUsers);

router.get("/list", getSalesUsersList);

router.patch("/:id", updateSalesUser);

router.delete("/:id", deleteSalesUser);

router.patch("/:id/password", changeSalesPassword);

router.patch("/:id/status", updateSalesStatus);

export default router;