import dotenv from "dotenv";
import nodemailer from "nodemailer";
// Load environment variables before accessing them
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
export const sendEmail = async (to, subject, html) => {
    try {
        const result = await transporter.sendMail({
            from: `"CRM System" <${emailUser}>`,
            to,
            subject,
            html,
        });
        console.log("Email sent successfully:", result.messageId);
        return result;
    }
    catch (error) {
        console.error("Email sending failed:", error);
        throw new Error("Failed to send email");
    }
};
export default transporter;
