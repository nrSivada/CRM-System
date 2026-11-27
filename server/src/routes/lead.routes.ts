import { Router } from "express";

import {  createLead,  getAllLeads,  convertLeadToCustomer,  updateLeadStatus,  updateLead,  deleteLead,} from "../controllers/lead.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {  createLeadActivity,  getLeadActivities,} from "../controllers/leadActivity.controller.js";

import {  createFollowUp,  getLeadFollowUps,  completeFollowUp,} from "../controllers/followUp.controller.js";

import { createDeal, getLeadDeals } from "../controllers/deal.controller.js";

const router = Router();

router.post("/",  authenticate,  authorizeRoles("SALES"),  createLead);

router.get("/",  authenticate,  authorizeRoles("SALES", "SUPER_ADMIN"),  getAllLeads);

router.patch("/:id",  authenticate,  authorizeRoles("SALES", "SUPER_ADMIN"),  updateLead);

router.delete("/:id",  authenticate,  authorizeRoles("SALES", "SUPER_ADMIN"),  deleteLead);

router.post("/:id/convert",  authenticate,  authorizeRoles("SALES", "SUPER_ADMIN"),  convertLeadToCustomer);

router.patch("/:id/status",  authenticate,  authorizeRoles("SALES", "SUPER_ADMIN"),  updateLeadStatus);

router.get("/:id/activities", authenticate, getLeadActivities);

router.post("/:id/activities",  authenticate,  createLeadActivity);

router.get(  "/:id/follow-ups",  authenticate,  getLeadFollowUps);

router.post(  "/:id/follow-ups",  authenticate,  createFollowUp);

router.get(
  "/:id/deals",
  authenticate,
  authorizeRoles("SALES", "SUPER_ADMIN"),
  getLeadDeals
);

router.post(
  "/:id/deals",
  authenticate,
  authorizeRoles("SALES"),
  createDeal
);

export default router;