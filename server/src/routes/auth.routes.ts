import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
import { authenticate, AuthRequest } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.post("/login", login);

router.get("/me", authenticate, (req: AuthRequest, res) => {
  res.status(200).json({
    success: true,
    message: "User authenticated successfully",
    user: req.user,
  });
});

router.get("/admin-only",authenticate,authorizeRoles("SUPER_ADMIN"),
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome Super Admin!",
    });
  }
);

export default router;