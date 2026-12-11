import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { ownershipGuard } from "../../middleware/ownershipGuard";
import { userController } from "./user.controller";
import { updateProfileValidationSchema } from "./user.zod";
import { validationRequest } from "../../middleware/validation.schema";
import { upload } from "../../middleware/upload.middleware";


const router: Router = Router();

// Logged-in user can see their own information
router.get("/me", requireAuth, userController.getMyProfileController);

// Only Admin can see all users
router.get("/", requireAuth, requireRole("ADMIN"), userController.getAllUsersController);

// Admin can see everyone
// User and Moderator can see only themselves
router.get("/:id", requireAuth, ownershipGuard,userController.getUserByIdController);

router.patch(
  "/profile-update",
  requireAuth,
  upload.single("profile_image"),
  validationRequest(updateProfileValidationSchema),
  userController.updateProfileController,
);

export const userRoute =  router;
