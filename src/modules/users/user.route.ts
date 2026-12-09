import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { ownershipGuard } from "../../middleware/ownershipGuard";
import { userController } from "./user.controller";


const router: Router = Router();

// Logged-in user can see their own information
router.get("/me", requireAuth, userController.getMyProfileController);

// Only Admin can see all users
router.get("/", requireAuth, requireRole("ADMIN"), userController.getAllUsersController);

// Admin can see everyone
// User and Moderator can see only themselves
router.get("/:id", requireAuth, ownershipGuard,userController.getUserByIdController);

export const userRoute =  router;
