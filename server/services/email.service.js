import nodemailer from "nodemailer";

import config from "../config/env.js";

const smtp = config.smtp;
let verifiedTransporter = null;
let verificationPromise = null;

export function getEmailConfigurationStatus() {
  const missing = [];

  if (!smtp.host.trim()) missing.push("SMTP_HOST");
  if (!Number.isInteger(smtp.port) || smtp.port < 1 || smtp.port > 65535) {
    missing.push("SMTP_PORT (1-65535)");
  }
  if (!smtp.user.trim()) missing.push("SMTP_USER");
  if (!smtp.pass) missing.push("SMTP_PASS");
  const senderAddress = smtp.from.match(/<([^<>]+)>/)?.[1] || smtp.from.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(senderAddress)) {
    missing.push("EMAIL_FROM (valid sender address)");
  }

  return {
    configured: missing.length === 0,
    missing,
  };
}

export function isEmailConfigured() {
  return getEmailConfigurationStatus().configured;
}

function safeVerificationMessage(error) {
  const code = error?.code;
  const responseCode = Number(error?.responseCode);

  if (code === "EAUTH" || responseCode === 535) {
    return "SMTP authentication failed. Check SMTP_USER and SMTP_PASS.";
  }
  if ([550, 553, 554].includes(responseCode) || code === "EENVELOPE") {
    return "SMTP rejected EMAIL_FROM. Use a sender address authorized by your provider.";
  }
  if (["ECONNECTION", "ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND"].includes(code)) {
    return "Cannot reach the SMTP server. Check SMTP_HOST, SMTP_PORT, and the TLS port.";
  }
  return "SMTP verification failed. Check the server settings and EMAIL_FROM sender.";
}

/** Verifies SMTP connectivity and authentication without sending a message. */
export async function verifyEmailTransport() {
  const status = getEmailConfigurationStatus();
  if (!status.configured) {
    return {
      configured: false,
      verified: false,
      message: `Email delivery is not configured. Missing: ${status.missing.join(", ")}.`,
    };
  }

  if (verifiedTransporter) {
    return { configured: true, verified: true, message: "SMTP connection verified." };
  }
  if (verificationPromise) return verificationPromise;

  verificationPromise = (async () => {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      requireTLS: smtp.port !== 465,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });

    try {
      await transporter.verify();
      verifiedTransporter = transporter;
      return { configured: true, verified: true, message: "SMTP connection verified." };
    } catch (error) {
      transporter.close();
      return {
        configured: true,
        verified: false,
        message: safeVerificationMessage(error),
      };
    }
  })();

  try {
    return await verificationPromise;
  } finally {
    verificationPromise = null;
  }
}

async function sendMessage(message) {
  const status = await verifyEmailTransport();
  if (!status.verified || !verifiedTransporter) {
    return { sent: false, reason: status.configured ? "SMTP_UNAVAILABLE" : "EMAIL_NOT_CONFIGURED" };
  }

  try {
    await verifiedTransporter.sendMail({ from: smtp.from, ...message });
    return { sent: true };
  } catch (error) {
    // Never log OTPs, SMTP credentials, or raw provider errors.
    return {
      sent: false,
      reason: "EMAIL_SEND_FAILED",
      message: safeVerificationMessage(error),
    };
  }
}

export function sendPortalCode(email, code) {
  return sendMessage({
    to: email,
    subject: "Your NexCraft project access code",
    text: [
      "Open " + config.clientOrigins[0] + "/portal to view your project.",
      "Your single-use code is " + code,
      "It expires in 15 minutes. Do not share it.",
      "If you were not expecting this invitation, please ignore it.",
    ].join("\n\n"),
  });
}

export function sendNewsletterConfirmation(email) {
  return sendMessage({
    to: email,
    subject: "NexCraft Insights subscription",
    text: "Thank you for subscribing to NexCraft Insights.",
  });
}

export async function sendSignupOtpEmail({ email, otp, expiresAt }) {
  return sendMessage({
    to: email,
    subject: "Your NexCraft Studio Console verification code",
    text: [
      `Your verification code is ${otp}.`,
      "Enter this code on the NexCraft Studio Console sign-up page.",
      `It expires at ${expiresAt.toISOString()}.`,
      "If you did not request this code, you can ignore this email.",
    ].join("\n\n"),
  });
}

export async function sendAdminInvitationEmail({ email, token, role, expiresAt }) {
  return sendMessage({
    to: email,
    subject: "You have been invited to the NexCraft Studio Console",
    text: [
      `You have been invited to join the NexCraft Studio Console as ${role}.`,
      `Your single-use invitation token is: ${token}`,
      "Open the admin sign-in page, choose the invitation option, and paste this token to create your account.",
      `The invitation expires at ${expiresAt.toISOString()}.`,
      "Your account will remain pending until an owner approves it.",
    ].join("\n\n"),
  });
}

/** Sends a team notification email for a persisted enquiry. */
export async function sendEnquiryNotification(enquiry) {
  const recipient = smtp.notifyTo || smtp.user;
  if (!isEmailConfigured() || !recipient) {
    return { sent: false, reason: "EMAIL_NOT_CONFIGURED" };
  }

  const result = await sendMessage({
    to: recipient,
    subject: `New NexCraft Enquiry: ${enquiry.referenceId || enquiry._id}`,
    text: [
      `Reference: ${enquiry.referenceId || enquiry._id}`,
      `Client: ${enquiry.clientName}`,
      `Email: ${enquiry.email}`,
      enquiry.phone ? `Phone: ${enquiry.phone}` : null,
      enquiry.preferredContactMethod ? `Preferred contact: ${enquiry.preferredContactMethod}` : null,
      enquiry.projectType ? `Project type: ${enquiry.projectType}` : null,
      ...(enquiry.referenceUrls || []).map(url => `Reference link: ${url}`),
      enquiry.company ? `Company: ${enquiry.company}` : null,
      enquiry.budget ? `Budget: ${enquiry.budget}` : null,
      enquiry.timeline ? `Timeline: ${enquiry.timeline}` : null,
      `Description: ${enquiry.projectDescription}`,
    ]
      .filter(Boolean)
      .join("\n"),
  });

  if (!result.sent) {
    console.warn("Enquiry notification email could not be delivered.");
  }
  return result;
}
