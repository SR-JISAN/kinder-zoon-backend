import { Router } from "express";
import { authController } from "./auth.controller";
import { validationRequest } from "../../middleware/validation.schema";
import { authValidation } from "./auth.validation";

const router = Router();

router.post("/register",validationRequest(authValidation.registerValidationSchema),  authController.registerController);

router.post("/verify-email",validationRequest(authValidation.emailVerifyValidationSchema), authController.emailVerificationController);

router.post("/resend-otp",validationRequest(authValidation.resendOtpValidationSchema), authController.resendOtpController);

router.post("/login",validationRequest(authValidation.loginValidationSchema), authController.loginController);

router.post("/forgot-password", authController.forgetPassController);

router.post("/reset-password", authController.resetPassController);

export const authRouter : Router = router;