import prisma from "../../lib/prisma";
import AppError from "../../utils/appError";
import httpStatus from "http-status"
import { IProfileUpdate } from "./user.interface";
import { deleteProfileImage, uploadProfileImage } from "../../utils/cloudinaryUpload";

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
  
  };


// const updateProfileService = async (
//   userId: string,
//   payload: IProfileUpdate,
// ) => {
//   const { profile_image, phone, address, city, state, country, postal_code } =
//     payload;

//     if(!userId){
//       throw new AppError(httpStatus.BAD_REQUEST,"Login Again!!!")
//     }

//   // Build profile data using only provided fields
//   const profileData = {
//     ...(address !== undefined && { address }),
//     ...(phone !== undefined && { phone }),
//     ...(city !== undefined && { city }),
//     ...(state !== undefined && { state }),
//     ...(country !== undefined && { country }),
//     ...(postal_code !== undefined && { postal_code }),
//   };

//   const hasProfileData = Object.keys(profileData).length > 0;

//   const hasUserData = profile_image !== undefined;

//   // Prevent empty update requests
//   if (!hasProfileData && !hasUserData) {
//     throw new AppError(
//       httpStatus.BAD_REQUEST,
//       "Please provide at least one field to update",
//     );
//   }

//   const updatedUser = await prisma.$transaction(async (tx) => {
//     // Check user existence and status
//     const existingUser = await tx.users.findUnique({
//       where: {
//         id: userId,
//       },
//       select: {
//         id: true,
//         user_status: true,
//       },
//     });

//     if (!existingUser) {
//       throw new AppError(httpStatus.NOT_FOUND, "User not found");
//     }

//     if (
//       existingUser.user_status === "BLOCKED" ||
//       existingUser.user_status === "DELETED"
//     ) {
//       throw new AppError(
//         httpStatus.FORBIDDEN,
//         `Your account is ${existingUser.user_status}. Profile update is not allowed.`,
//       );
//     }

//     // Update user and profile atomically
//     const user = await tx.users.update({
//       where: {
//         id: userId,
//       },

//       data: {
//         ...(hasUserData && {
//           profile_image,
//         }),

//         ...(hasProfileData && {
//           profile: {
//             upsert: {
//               create: profileData,
//               update: profileData,
//             },
//           },
//         }),
//       },

//       select: {
//         id: true,
//         user_name: true,
//         email: true,
//         profile_image: true,
//         profile: {
//           select: {
//             phone: true,
//             address: true,
//             city: true,
//             state: true,
//             country: true,
//             postal_code: true,
//           },
//         },
//       },
//     });

//     return user;
//   });

//   return updatedUser;
// };

 


const updateProfileService = async (
  userId: string,
  payload: IProfileUpdate,
  imageBuffer?: Buffer,
) => {
  const { phone, address, city, state, country, postal_code } = payload;

  const profileData = {
    ...(phone !== undefined && { phone }),
    ...(address !== undefined && { address }),
    ...(city !== undefined && { city }),
    ...(state !== undefined && { state }),
    ...(country !== undefined && { country }),
    ...(postal_code !== undefined && { postal_code }),
  };

  const hasProfileData = Object.keys(profileData).length > 0;

  if (!hasProfileData && !imageBuffer) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please provide at least one field to update",
    );
  }

  // Check user before uploading image
  const existingUser = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      id: true,
      user_status: true,
      profile_image_id: true,
    },
  });

  if (!existingUser) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  if (
    existingUser.user_status === "BLOCKED" ||
    existingUser.user_status === "DELETED"
  ) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      "Your account is not allowed to update profile",
    );
  }

  let newImage: {
    secure_url: string;
    public_id: string;
  } | null = null;

  try {
    // Step 1: Upload new image
    if (imageBuffer) {
      newImage = await uploadProfileImage(imageBuffer);
    }

    // Step 2: Update database atomically
    const updatedUser = await prisma.$transaction(async (tx) => {
      // Recheck status inside transaction
      const currentUser = await tx.users.findUnique({
        where: { id: userId },
        select: {
          user_status: true,
        },
      });

      if (!currentUser || currentUser.user_status !== "ACTIVE") {
        throw new AppError(httpStatus.FORBIDDEN, "Your account is not active");
      }

      return tx.users.update({
        where: { id: userId },
        data: {
          ...(newImage && {
            profile_image: newImage.secure_url,
            profile_image_id: newImage.public_id,
          }),

          ...(hasProfileData && {
            profile: {
              upsert: {
                create: profileData,
                update: profileData,
              },
            },
          }),
        },
        select: {
          id: true,
          user_name: true,
          email: true,
          profile_image: true,
          profile_image_id: true,
          profile: true,
        },
      });
    });

    // Step 3: Delete old image only after DB success
    if (
      newImage &&
      existingUser.profile_image_id &&
      existingUser.profile_image_id !== newImage.public_id
    ) {
      try {
        await deleteProfileImage(existingUser.profile_image_id);
      } catch (error) {
        // Do not fail successful profile update
        console.error("Old profile image cleanup failed:", error);
      }
    }

    return updatedUser;
  } catch (error) {
    // Step 4: Cleanup new image if DB update fails
    if (newImage?.public_id) {
      try {
        await deleteProfileImage(newImage.public_id);
      } catch (cleanupError) {
        console.error("New image cleanup failed:", cleanupError);
      }
    }

    throw error;
  }
};








export const userService = {
  getMyProfileService,
  getAllUsersService,
  getUserByIdService,
  updateProfileService,
};
