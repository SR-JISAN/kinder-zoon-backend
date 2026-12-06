import app from "./app";
import config from "./config";
import prisma from "./lib/prisma";
import { connectRedis } from "./lib/redis";

import { AdminSeed, ModeratorSeed } from "./utils/seed";

const port = Number(config.port);
async function  main (){
    try {
       await prisma.$connect();
        console.log("prisma connected");
        await connectRedis();


         await import("./workers/email.worker");
         console.log("Email Worker imported");

        app.listen(port, () => {
         console.log(`Server is running on ${port}`);
       });

       AdminSeed();

       console.log("Admin Created Successfully");

       ModeratorSeed();
       console.log("Moderator Created Successfully");

         
    } catch (error) {
        console.log(`server error ${error}`)
       await prisma.$disconnect()
        console.log("prisma disconnected")
        process.exit(1)
    }
};

main()