import ejs from "ejs";
import fs from "fs";
import path from "path";

const templateDir = path.join(process.cwd(), "src", "template");

const loadTemplate = (fileName: string) => {
  const templatePath = path.join(templateDir, fileName);

  const templateContent = fs.readFileSync(templatePath, "utf-8");

  return ejs.compile(templateContent);
};

// Compile templates only once
const registrationTemplate = loadTemplate("verify-email.ejs");
const forgetPasswordTemplate = loadTemplate("forget-password.ejs");

interface OTPEmailData {
  name: string;
  otp: string;
  expiresInMinutes: number;
}

export const renderVerificationEmail = (data: OTPEmailData) => {
  return registrationTemplate(data);
};

export const renderForgetPasswordEmail = (data: OTPEmailData) => {
  return forgetPasswordTemplate(data);
};

interface WelcomeEmailData {
  name: string;
  shopUrl: string;
}

export const renderWelcomeEmail = ({ name, shopUrl }:  WelcomeEmailData) => {
  const template = loadTemplate("welcome-mail.ejs");

  return template({ name, shopUrl });
};