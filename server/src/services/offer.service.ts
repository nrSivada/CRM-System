import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const emailUser = process.env.EMAIL_USER;
const emailPassword = process.env.EMAIL_PASS;

if (!emailUser || !emailPassword) {
  throw new Error("Email credentials are missing in .env");
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: emailUser,
    pass: emailPassword,
  },
});

export const sendFollowUpEmail = async (
  to: string,
  subject: string,
  html: string
) => {
  return transporter.sendMail({
    from: `"CRM System" <${emailUser}>`,
    to,
    subject,
    html,
  });
};

export const sendOfferEmail = async (
  to: string,
  subject: string,
  html: string,
  cc: string[] = []
) => {
  return transporter.sendMail({
    from: `"CRM System" <${emailUser}>`,
    to,
    cc: cc.length ? cc : undefined,
    subject,
    html,
  });
};