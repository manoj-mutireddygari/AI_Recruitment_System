/**
 * Email Service
 *
 * Handles sending transactional emails via SMTP using nodemailer.
 * Resolves credentials dynamically in order:
 *  1. Parse SMTP connection string from emailKey in system_config/settings (Admin Panel)
 *  2. Read from process.env SMTP variables
 *  3. Fall back to secure local console log printing for key-less/offline development
 */

const nodemailer = require("nodemailer");
const { db } = require("../config/firebase");
const { logger } = require("../utils/logger");

/**
 * Resolves SMTP transport configuration dynamically
 */
async function getSmtpConfig() {
  // 1. Try to get from Firestore settings
  try {
    const docRef = db.collection("system_config").doc("settings");
    const doc = await docRef.get();
    if (doc.exists) {
      const data = doc.data();
      const smtpUser = data.smtpUser || data.smtp_user;
      const smtpPass = data.smtpPass || data.smtp_pass;

      if (smtpUser && smtpUser.trim() && smtpPass && smtpPass.trim()) {
        const user = smtpUser.trim();
        const pass = smtpPass.trim();

        // Detect host based on email suffix or default to Gmail
        let host = "smtp.gmail.com";
        if (user.endsWith("@outlook.com") || user.endsWith("@hotmail.com") || user.includes("outlook")) {
          host = "smtp.office365.com";
        } else if (user.endsWith("@yahoo.com") || user.includes("yahoo")) {
          host = "smtp.mail.yahoo.com";
        }

        return {
          host,
          port: 587,
          secure: false, // 587 uses STARTTLS
          auth: { user, pass },
        };
      }
    }
  } catch (err) {
    logger.warn(`[EmailService] Failed to load SMTP config from Firestore: ${err.message}`);
  }

  // 2. Fall back to process.env
  if (process.env.SMTP_HOST) {
    return {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true" || process.env.SMTP_PORT === "465",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    };
  }

  return null;
}

/**
 * Send an email
 * @param {string} to
 * @param {string} subject
 * @param {string} body (HTML or plain text)
 * @returns {Promise<boolean>}
 */
const sendMail = async (to, subject, body) => {
  const fromEmail = process.env.SMTP_FROM || "noreply@elevate.com";

  try {
    const config = await getSmtpConfig();

    if (!config) {
      logger.info(`[EmailService] SMTP not configured. Printing email to logs instead:
----------------------------------------
To: ${to}
Subject: ${subject}
From: ${fromEmail}
Content:
${body}
----------------------------------------`);
      return true;
    }

    let transporter;
    if (config.connectionUrl) {
      transporter = nodemailer.createTransport(config.connectionUrl);
    } else {
      transporter = nodemailer.createTransport(config);
    }

    const mailOptions = {
      from: `"Elevate Platform" <${fromEmail}>`,
      to,
      subject,
      text: body.replace(/<[^>]*>/g, ""), // simple html-to-text strip for fallback text view
      html: body,
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`[EmailService] Email successfully sent to ${to}: ${info.messageId}`);
    return true;
  } catch (err) {
    logger.error(`[EmailService] Failed to send email to ${to}: ${err.message}`);
    return false;
  }
};

module.exports = {
  sendMail,
};
