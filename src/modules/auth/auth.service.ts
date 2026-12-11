import { IncomingHttpHeaders } from "http";
import { auth } from "../../lib/auth";
import prisma from "../../lib/prisma";
import AppError from "../../utils/appError";
import { ILogin, IUser, IVerifyEmail } from "./auth.interface";
import httpStatus from "http-status";
import { fromNodeHeaders } from "better-auth/node";
import path from "path";
import { transporter } from "../../lib/nodeMailer";
import config from "../../config";
import ejs from "ejs"

const registerService = async (user:IUser)=>{
    const {user_name,email,password} = user ;
    const userEmail = email.trim().toLocaleLowerCase();

    const userExist = await prisma.users.findUnique({
      where: {
        email: userEmail
      }
    });

    if(userExist){
      throw new AppError(httpStatus.BAD_REQUEST,"This Email already have user. Try with another email")
    };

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


   return {
    email: userEmail,
   };
};

const emailVerificationService = async (payload: IVerifyEmail) => {
  const userEmail = payload.email.trim().toLowerCase();

  // Step 1: Verify OTP through Better Auth
  const verification = await auth.api.verifyEmailOTP({
    body: {
      email: userEmail,
      otp: payload.otp,
    },
  });

  if (!verification) {
    throw new AppError(httpStatus.BAD_REQUEST, "Email verification failed");
  }

  // Step 2: Find verified user
  const user = await prisma.users.findUnique({
    where: {
      email: userEmail,
    },
    select: {
      id: true,
      user_name: true,
      email: true,
      verified: true
    },
  });

  if (!user || !user.verified) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Email verification unsuccessful",
    );
  }

  const profileData = Object.fromEntries(
    Object.entries(payload.profile ?? {}).filter(
      ([_, value]) => value !== undefined,
    ),
  );

  // Step 3: Save profile information
  await prisma.profiles.upsert({
    where: {
      user_id: user.id,
    },

    update: profileData,

    create: {
      user_id: user.id,
      ...profileData,
    },
  });

  const templatePath = path.join(process.cwd(), "/src/template/welcome-mail.ejs");

  const html = await ejs.renderFile(templatePath, {
      name: user.user_name,
      shopUrl : config.frontend_url
    });

  await transporter.sendMail({
    from: config.sender_email,
    to: user.email,
    subject : "Warm Welcome to Kinder Zoon",
    html
  });

  return {
   user
  };
};


const resendOtpService = async (email: string) => {
  const userEmail = email.trim().toLocaleLowerCase();

  const user = await prisma.users.findUnique({
    where: {
      email: userEmail,
    },
    select: {
      id: true,
      verified: true,
    },
  });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "Account not found");
  }

  // Already verified users don't need another OTP
  if (user.verified) {
    throw new AppError(httpStatus.BAD_REQUEST, "Email is already verified");
  }

  await auth.api.sendVerificationOTP({
    body: {
      email: userEmail,
      type: "email-verification",
    },
  });
  return {
    email: userEmail,
  };
};


const loginService = async(payload: ILogin, headers: IncomingHttpHeaders)=>{
   const userEmail = payload.email.trim().toLowerCase();
   
   const existingUser = await prisma.users.findUnique({
     where: { email: userEmail },
     include: { 
      profile: true
     
      },
      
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

   const account = await prisma.account.findFirst({
    where:{
      userId:existingUser?.id
    },
    select:{
      providerId:true
    }
   });

   if(account?.providerId === "google"){
    throw new AppError(httpStatus.BAD_REQUEST,"Login with google account. you are not credentials user.")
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

   const templatePath = path.join(
     process.cwd(),
     "/src/template/welcome-mail.ejs",
   );

   const html = await ejs.renderFile(templatePath, {
     name: data.user.name,
     shopUrl: config.frontend_url,
   });

   await transporter.sendMail({
     from: config.sender_email,
     to: data.user.email,
     subject: "Warm Welcome to Kinder Zoon",
     html,
   });

   return {
     cookies,
     result: {
       user: data.user,
       token: data.token,
      },
    };
  };
  


const forgetPassService = async (email: string) => {
  const userEmail = email.trim().toLowerCase();

  const user = await prisma.users.findUnique({
    where: {
      email: userEmail,
    },
    select: {
      verified: true,
      user_status: true,
    },
  });

  if (
    !user ||
    !user.verified ||
    user.user_status === "BLOCKED" ||
    user.user_status === "DELETED"
  ) {
    return {
      email: userEmail,
      message:
        "If your account is eligible, a password reset OTP will be sent.",
    };
  }

  const result = await auth.api.requestPasswordResetEmailOTP({
    body: {
      email: userEmail,
    },
  });


  return {
    email: userEmail,
  };
};


const resetPassService = async (
  email: string,
  otp: string,
  newPassword: string,
  confirmPassword:string
) => {
  const userEmail = email.trim().toLowerCase();

  const user = await prisma.users.findUnique({
    where: {
      email: userEmail,
    },
    select:{
      user_name: true
    }
  });

  if(!user){
    throw new AppError(httpStatus.NOT_FOUND,"User noy found")
  }
  
  if(newPassword !== confirmPassword){
    throw new AppError(httpStatus.CONFLICT,"New Password and confirm password did not matched.")
  };

  const result = await auth.api.resetPasswordEmailOTP({
    body: {
      email: userEmail,
      otp,
      password: newPassword,
    },
  });

  if(!result.success){
    throw new AppError(httpStatus.BAD_REQUEST, "Something went wrong! otp doesn't sent please try again.")
  }

  const templatePath = path.join(
    process.cwd(),
    "/src/template/password-reset-success.ejs",
  );

  const html = await ejs.renderFile(templatePath, {
    name: user.user_name,
    shopUrl: config.frontend_url,
  });

  await transporter.sendMail({
    from: config.sender_email,
    to: userEmail,
    subject: "Warm Welcome to Kinder Zoon",
    html,
  });


  return {
    
    result,
  };
};
  
  


export const authService = {
    registerService,
    emailVerificationService,
    loginService,
    resendOtpService,
    forgetPassService,
    resetPassService,
}