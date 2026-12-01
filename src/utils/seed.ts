import config from "../config";
import { UserRole } from "../generated/prisma/enums"
import { auth } from "../lib/auth";
import prisma from "../lib/prisma"
import AppError from "./appError";
import httpStatus from "http-status"


export const AdminSeed = async ()=>{
    try {
        const isExistAdmin = await prisma.users.findFirst({
            where:{
                role: UserRole.ADMIN
            }
        });

        if(isExistAdmin){
           console.log("Admin Already Exist");
            return 
        };

        const name = config.admin_name;
        const email =config.admin_email;
        const password = config.admin_password;

        if (!name || !email || !password) {
           throw new AppError(httpStatus.BAD_REQUEST,"Something is missing name, email or password");
         };

       const result = await auth.api.signUpEmail({
           body: {
             name,
             email,
             password,
           }
         });

     const createAdmin = await prisma.users.update ({
            where: {
                id: result.user.id
            },
            data:{
                role: UserRole.ADMIN,
                profile:{
                   create :{
                        phone:null
                    }
                }
            }, 
            include:{
                profile: true
            }
        })

        console.log(createAdmin);
    } catch (error) {
         console.log(error);
         await prisma.users.delete({
           where: {
             email: config.admin_email,
           },
         });
    }
};


export const ModeratorSeed = async ()=>{
    try {
        const isExistModerator = await prisma.users.findFirst({
            where:{
                role: UserRole.MODERATOR
            }
        });

        if(isExistModerator){
           console.log("Moderator Already Exist");
            return 
        };

        const name = config.moderator_name;
        const email =config.moderator_email;
        const password = config.moderator_password;

        if (!name || !email || !password) {
           throw new AppError(httpStatus.BAD_REQUEST,"Something is missing name, email or password");
         };

       const result = await auth.api.signUpEmail({
           body: {
             name,
             email,
             password,
           }
         });

     const createModerator = await prisma.users.update ({
            where: {
                id: result.user.id
            },
            data:{
                role: UserRole.MODERATOR,
                profile:{
                   create :{
                        phone:null
                    }
                }
            }, 
            include:{
                profile: true
            }
        })

        console.log(createModerator);
    } catch (error) {
         console.log(error);
         await prisma.users.delete({
           where: {
             email: config.moderator_email,
           },
         });
    }
}