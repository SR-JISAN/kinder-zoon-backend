import express, {
  type Request,
  type Response,
  type Application,
} from "express";
import cors from "cors";
import config from "./config";
import statusCode from "http-status";


const app:Application = express();


app.use(cors({
    origin:[
    config.frontend_url 
    ],
    credentials:true
}));

app.use(express.json());

app.use(express.urlencoded({
    extended:true
}));


app.get("/",(req:Request, res: Response)=>{
    res.status(statusCode.OK).json({
        success:true,
        message:"Kinder Zoon Server is running successfully"
    })
});

export default app;