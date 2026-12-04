import ejs from "ejs";
import fs from "fs";
import path from "path";


const templatePath = path.join(
  process.cwd(),
  "src",
  "template",
  "verify-email.ejs",
);

const templateContent = fs.readFileSync(templatePath, "utf-8");

const compiledTemplate = ejs.compile(templateContent)

export const renderVerificationEmail=(data:{name: string , otp: string, expiresInMinutes: number} )=>{
     return compiledTemplate(data);
};

