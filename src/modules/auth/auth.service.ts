import { IncomingHttpHeaders } from "http";
import { auth } from "../../lib/auth";
import prisma from "../../lib/prisma";
import AppError from "../../utils/appError";
import { ILogin, IUser } from "./auth.interface";
import httpStatus from "http-status";
import { fromNodeHeaders } from "better-auth/node";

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


const loginService = async(payload: ILogin, headers: IncomingHttpHeaders)=>{
   const userEmail = payload.email.trim().toLowerCase();
   
   const existingUser = await prisma.users.findUnique({
     where: { email: userEmail },
     include: { profile: true },
   });

   if (existingUser) {
     if (existingUser.isDeleted || existingUser.user_status === "DELETED") {
       throw new AppError(
         httpStatus.FORBIDDEN,
         "This account has been deleted",
       );
     }
     if (existingUser.user_status === "BLOCKED") {
       throw new AppError(
         httpStatus.FORBIDDEN,
         "Your account is blocked. Please contact support",
       );
     }
   };

   const response = await auth.api.signInEmail({
     body: {
       email: userEmail,
       password: payload.password,
     },
     headers: fromNodeHeaders(headers),
     asResponse: true
   });


   const data = await response.json();

   const cookies = response.headers.getSetCookie();

   return {
     cookies,
     result: {
       user: data.user,
       token: data.token,
     },
   };
};


export const authService = {
    registerService,
    loginService
}