/**
 * emailService.js — SendGrid Email Wrapper (simple version)
 *
 * Provides a minimal sendEmail() function used for password reset emails.
 * The more complete version with replyTo support is in utils/sendEmail.js.
 *
 * Requires SENDGRID_API_KEY and SENDGRID_EMAIL to be set in .env.
 *
 * @param {string} to       - Recipient email address
 * @param {string} subject  - Email subject line
 * @param {string} text     - Email body text (can be HTML)
 */
const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmail = async (to, subject, text) => {
  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_EMAIL,
      subject,
      text,
    });
  } catch (error) {
    console.error("Email error:", error);
  }
};

module.exports = sendEmail;
