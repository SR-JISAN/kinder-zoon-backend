import type { Response } from "express";

import statusCode from "http-status";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";
import prisma from "../../lib/prisma";
import { SendResponse } from "../../utils/sendResponse";
import { userService } from "./users.service";
import { CatchAsync } from "../../utils/catchAsync";


// Get logged-in user's information
 const getMyProfileController = CatchAsync(
  async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;

    const result = await userService.getMyProfileService(userId);

    SendResponse(res, {
      success: true,
      statusCode: statusCode.OK,
      message: "Your profile retrieved successfully",
      data: result,
    });
  },
);

// Get all users (Admin only)
 const getAllUsersController = CatchAsync(
  async (req: AuthenticatedRequest, res: Response) => {
    const result = await userService.getAllUsersService();

    SendResponse(res, {
      success: true,
      statusCode: statusCode.OK,
      message: "Users retrieved successfully",
      data: result,
    });
  },
);

// Get user by ID
const getUserByIdController = CatchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.params.id as string

  const user = await userService.getUserByIdService(userId);

 SendResponse(res, {
    success: true,
    statusCode: statusCode.OK,
    message: "User retrieved successfully",
    data: user,
  });
});

export const userController = {
  getMyProfileController,
  getAllUsersController,
  getUserByIdController,
};