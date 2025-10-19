import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

// ✅ Create transporter
const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com", // your SMTP host
  port: 587,
  secure: false, // true if using 465
  auth: {
    user: process.env.SMTP_USER?.trim(),
    pass: process.env.SMTP_PASS?.trim(),
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// ✅ Verify transporter connection
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Email transporter failed:", error.message);
    console.error("Check SMTP_USER and SMTP_PASS in your .env file!");
  } else {
    console.log("✅ Email transporter ready");
  }
});

// ✅ Default export for ESM
export default transporter;
