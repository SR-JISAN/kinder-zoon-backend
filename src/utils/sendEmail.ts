import config from "../config";
import { transporter } from "../lib/nodeMailer";


interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async ({ to, subject, html }: SendEmailOptions) => {
  return await transporter.sendMail({
    from: config.sender_email,
    to,
    subject,
    html,
  });
};
