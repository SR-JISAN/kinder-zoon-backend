import { auth } from "../../lib/auth";
import prisma from "../../lib/prisma";
import AppError from "../../utils/appError";
import { IUser } from "./auth.interface";
import httpStatus from "http-status";

const registerService = async (user:IUser)=>{
    const {user_name,email,password,profile} = user ;
    const userEmail = email.trim().toLocaleLowerCase();

   const authResponse = await auth.api.signUpEmail({
    body:{
        name: user_name,
        email: userEmail,
        password
    }
   });

   if (!authResponse.user) {
     throw new AppError(httpStatus.BAD_REQUEST, "User registration failed");
   };

   if(profile){
    await prisma.profiles.upsert({
      where: {
        user_id: authResponse.user.id,
      },
      update: {
        phone: profile.phone,
        address: profile.address,
        city: profile.city,
        state: profile.state,
        country: profile.country,
        postal_code: profile.postal_code,
      },
      create: {
        user_id: authResponse.user.id,
        phone: profile.phone,
        address: profile.address,
        city: profile.city,
        state: profile.state,
        country: profile.country,
        postal_code: profile.postal_code,
      },
    });
   };

   return {
    ...authResponse.user,
    profile: profile
   };

   


};


export const authService = {
    registerService
}