import { Router } from "express";
import { authController } from "./auth.controller";
import { validationRequest } from "../../middleware/validation.schema";
import { authValidation } from "./auth.validation";

const router = Router();

router.post("/register",validationRequest(authValidation.registerValidationSchema),  authController.registerController);

router.post("/login", authController.loginController);

export const authRouter : Router = router;