import dotenv from "dotenv";
import path from "path"

dotenv.config({
    path: path.join(process.cwd(), ".env")
})

export default {
    node_env : process.env.NODE_ENV,
    port : process.env.PORT,
    frontend_url: process.env.FRONTEND_URL!,
    better_auth_url: process.env.BETTER_AUTH_URL!,
    better_auth_secret: process.env.BETTER_AUTH_SECRET!,
}