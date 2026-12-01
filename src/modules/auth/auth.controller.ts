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



export const authController = {
    registerController
};