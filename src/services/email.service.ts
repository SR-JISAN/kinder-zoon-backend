import { renderWelcomeEmail } from "../utils/emailTemplate";
import { sendEmail } from "../utils/sendEmail";

export const sendWelcomeEmail = async (
  name: string,
  email: string,
  shopUrl: string,
) => {
  const html = renderWelcomeEmail({
    name,
    shopUrl,
  });

  await sendEmail({
    to: email,
    subject: "Welcome to Kinder Zoon!",
    html,
  });
};
