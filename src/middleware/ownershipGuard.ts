import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "./auth.middleware";
import { SendResponse } from "../utils/sendResponse";
import httpStatus from "http-status";

export const ownershipGuard = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) =>{

    const loggedInUser = req.user;
    const requestUserId = req.user?.id;

    if (!loggedInUser) {
      return SendResponse(res, {
        success: false,
        statusCode: httpStatus.UNAUTHORIZED,
        message: "You are not authorized",
        data: null,
      });
    };

    if(loggedInUser.role === "ADMIN"){
        return next();
    };

    if(loggedInUser.id !== requestUserId){
          return SendResponse(res, {
            success: false,
            statusCode: httpStatus.FORBIDDEN,
            message: "You can only access your own information",
            data: null,
          });
    };
    next();
};