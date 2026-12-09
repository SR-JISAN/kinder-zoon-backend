import prisma from "../../lib/prisma";
import AppError from "../../utils/appError";
import httpStatus from "http-status"

const getMyProfileService = async (userId: string) => {
const user = await prisma.users.findFirst({
  where: {
    id: userId,
    isDeleted: false,
  },
  select: {
    id: true,
    user_name: true,
    email: true,
    role: true,
    profile_image: true,
    verified: true,
    user_status: true,
    created_at: true,
    profile: true,
  },
});

return user
};

const getAllUsersService = async ()=>{
    const users = await prisma.users.findMany({
        where: {
          isDeleted: false,
        },
        select: {
          id: true,
          user_name: true,
          email: true,
          role: true,
          profile_image: true,
          verified: true,
          user_status: true,
          created_at: true,
          profile: true,
        },
      });

    return users;
};

const getUserByIdService = async(userId: string)=>{
        const user = await prisma.users.findFirst({
          where: {
            id: userId,
            isDeleted: false,
          },
          select: {
            id: true,
            user_name: true,
            email: true,
            role: true,
            profile_image: true,
            verified: true,
            user_status: true,
            created_at: true,
            profile: true,
          },
        });
if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
     
    }
    return user
  
  }






export const userService = {
  getMyProfileService,
  getAllUsersService,
  getUserByIdService,
};
