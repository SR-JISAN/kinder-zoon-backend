import app from "./app";
import config from "./config";
import prisma from "./lib/prisma";

const port = config.port
function main(){
    try {
        prisma.$connect()
        console.log("prisma connected")
        app.listen(port,()=>{
            console.log(`Server is running on ${port}`)
        })
    } catch (error) {
        console.log(`server error ${error}`)
        prisma.$disconnect()
        console.log("prisma disconnected")
        process.exit(1)
    }
}

main()