/**
 * utils/sendEmail.js — Enhanced SendGrid Email Sender
 *
 * Used by the contact route to forward contact form messages to the admin.
 * Supports replyTo so the admin can reply directly to the user who sent the form.
 *
 * @param {string} to        - Recipient (admin email from .env RECEIVER_EMAIL)
 * @param {string} subject   - Email subject line
 * @param {string} text      - Email body
 * @param {string} userEmail - Contact form submitter's email (set as reply-to)
 *
 * @throws {Error} Re-throws SendGrid errors so the route can return a 500.
 */
const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmail = async (to, subject, text, userEmail) => {
  try {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_EMAIL,
      subject,
      text,
      replyTo: userEmail,
      mailSettings: {
        sandboxMode: {
          enable: false
        }
      }
    });

    console.log("✅ Email sent successfully");
  } catch (error) {
    console.error("❌ SendGrid error:");
    console.error(error.response?.body || error.message || error);
    throw error;
  }
};

module.exports = sendEmail;
