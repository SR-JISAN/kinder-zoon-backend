import app from "./app";
import config from "./config";
import prisma from "./lib/prisma";

const port = Number(config.port);
async function  main (){
    try {
       await prisma.$connect()
        console.log("prisma connected")
       const server = app.listen(port, () => {
         console.log(`Server is running on ${port}`);
       });

         const shutdown = async (signal: string) => {
           console.log(`${signal} received. Shutting down...`);

           server.close(async () => {
             try {
               await prisma.$disconnect();
               console.log("Database disconnected");
               process.exit(0);
             } catch (error) {
               console.error("Shutdown error:", error);
               process.exit(1);
             }
           });
         };

         process.on("SIGTERM", () => shutdown("SIGTERM"));
         process.on("SIGINT", () => shutdown("SIGINT"));

    } catch (error) {
        console.log(`server error ${error}`)
       await prisma.$disconnect()
        console.log("prisma disconnected")
        process.exit(1)
    }
};

main()