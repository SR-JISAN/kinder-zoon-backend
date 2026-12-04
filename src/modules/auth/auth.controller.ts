import { Request, Response } from "express";
import { CatchAsync } from "../../utils/catchAsync";
import { authService } from "./auth.service";
import { SendResponse } from "../../utils/sendResponse";
import StatusCode from "http-status"

const registerController = CatchAsync(async(req:Request, res:Response)=>{
   const payload = req.body;
   const result = await authService.registerService(payload);

   SendResponse(res,{
    success:true,
    statusCode: StatusCode.CREATED,
    message: "Otp send successfully. Please verify your email.",
    data: result
   })
});

const emailVerificationController = CatchAsync(async(req: Request, res: Response)=>{
     const result = await authService.emailVerificationService(req.body);

     SendResponse(res, {
       statusCode: StatusCode.OK,
       success: true,
       message: "Registration completed successfully",
       data: result,
     });
});

const resendOtpController = CatchAsync(async(req: Request, res: Response)=>{
     const result = await authService.resendOtpService(
       req.body.email,
     );

     SendResponse(res, {
       statusCode: StatusCode.OK,
       success: true,
       message: "Verification OTP sent successfully",
       data: result,
     });
});


const loginController = CatchAsync(async(req: Request, res: Response)=>{


    const { cookies, result } = await authService.loginService(
      req.body,
      req.headers,
    );

    if (cookies && cookies.length > 0) {
      res.setHeader("Set-Cookie", cookies);
    };

    SendResponse(res,{
        success: true,
        statusCode: StatusCode.OK,
        message: "You have Logged In Successfully",
        data:result
    });

});

const forgetPassController = CatchAsync(async (req: Request, res: Response) => {
  const { email } = req.body;

  const result = await authService.forgetPassService(email);

  SendResponse(res, {
    statusCode: StatusCode.OK,
    success: true,
    message: "If your account is eligible, a password reset OTP will be sent.",
    data: {
      email: result.email,
    },
  });
});


const resetPassController = CatchAsync(async (req: Request, res: Response) => {
  const { email, otp, newPassword, confirmPassword } = req.body;

  const result = await authService.resetPassService(
    email,
    otp,
    newPassword,
    confirmPassword,
  );

  SendResponse(res, {
    statusCode: StatusCode.OK,
    success: true,
    message: "Password reset successfully.",
    data: result
  });
});


export const authController = {
  registerController,
  emailVerificationController,
  loginController,
  resendOtpController,
  forgetPassController,
  resetPassController,
};