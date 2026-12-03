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
    message: "Your Account Created Successfully",
    data: result
   })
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



export const authController = {
    registerController,
    loginController
};