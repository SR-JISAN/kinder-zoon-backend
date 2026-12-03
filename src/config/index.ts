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
    admin_name: process.env.ADMIN_NAME!,
    admin_email: process.env.ADMIN_EMAIL!,
    admin_password: process.env.ADMIN_PASSWORD!,
    moderator_name: process.env.MODERATOR_NAME!,
    moderator_email: process.env.MODERATOR_EMAIL!,
    moderator_password: process.env.MODERATOR_PASSWORD!,
    smtp_user: process.env.SMTP_USER!,
    smtp_password: process.env.SMTP_PASSWORD!,
    sender_email: process.env.SENDER_EMAIL!
}