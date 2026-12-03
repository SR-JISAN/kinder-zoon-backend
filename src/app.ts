import express, {
  type Request,
  type Response,
  type Application,
} from "express";
import cors from "cors";
import config from "./config";
import statusCode from "http-status";
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";
import { authRouter } from "./modules/auth/auth.route";
import { globalError } from "./middleware/global.error";


const app:Application = express();





app.use(cors({
    origin:[
    config.frontend_url 
    ],
    credentials:true
}));


app.all("/api/auths/*splat", toNodeHandler(auth));

app.use(express.json());

app.use(express.urlencoded({
    extended:true
}));


app.use("/api/auth", authRouter);


app.get("/",(req:Request, res: Response)=>{
    res.status(statusCode.OK).json({
        success:true,
        message:"Kinder Zoon Server is running successfully"
    })
});

app.use(globalError);

export default app;