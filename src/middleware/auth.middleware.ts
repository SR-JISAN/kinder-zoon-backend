import type{ NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import statusCode from "http-status"
import prisma from "../lib/prisma";
import { SendResponse } from "../utils/sendResponse";

type userRole = "USER" | "ADMIN" | "MODERATOR";

export interface AuthenticatedRequest extends Request{
 user?: typeof auth.$Infer.Session.user & {
    role: userRole
 };

 session?: typeof auth.$Infer.Session.session;
};


export const requireAuth = async(req:AuthenticatedRequest, res: Response, next: NextFunction)=>{

    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers)
        });

        if(!session){
            return res.status(statusCode.UNAUTHORIZED).json({
                success: false,
                statusCode: statusCode.UNAUTHORIZED,
                message: "You are not authorized for this service"
            })
        };


        const dbUser = await prisma.users.findUnique({
            where:{ id: session.user.id}
            , select :{
                role: true,
                user_status : true,
                isDeleted: true,
                verified:true
            }
        });

    if (
      !dbUser ||
      dbUser.isDeleted ||
      dbUser.user_status !== "ACTIVE" ||
      !dbUser.verified
    ) {
      return SendResponse(res, {
        success: false,
        statusCode: statusCode.FORBIDDEN,
        message: "Your account is not active or verified",
        data: null,
      });
    };

    req.user = {
        ...session.user,
        role : dbUser.role as userRole
    };

    req.session = session.session;
    next()
    } catch (error:any) {
        console.log(error)
        next(error)
    };

};

export const requireRole = (...roles: userRole[])=>{
    return (req: AuthenticatedRequest, res: Response, next: NextFunction)=>{
        if(!req.user){
            return SendResponse(res,{
                success: false,
                statusCode: statusCode.UNAUTHORIZED,
                message: "You are not Authorized",
                data: null
            });
        };

        if(!roles.includes(req.user.role)){
            return SendResponse(res, {
              success: false,
              statusCode: statusCode.FORBIDDEN,
              message: "You don't have permission",
              data: null,
            });
        }
        next()
    }
};