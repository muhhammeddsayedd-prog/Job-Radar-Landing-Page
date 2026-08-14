import { Resend } from "resend";

const SUBJECT = "Confirm your Job Radar founding waitlist spot";

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function confirmationEmailHtml(confirmUrl, unsubscribeUrl, privacyUrl) {
  const safeConfirmUrl = escapeHtml(confirmUrl);
  const safeUnsubscribeUrl = escapeHtml(unsubscribeUrl);
  const safePrivacyUrl = escapeHtml(privacyUrl);
  return "<!doctype html>"
    + '<html lang="en" dir="ltr"><head><meta charset="utf-8">'
    + "<title>" + SUBJECT + "</title></head>"
    + '<body style="margin:0;background:#f2f3f0;color:#0b0f0d;font-family:Arial,sans-serif;">'
    + '<div lang="en" dir="ltr" style="max-width:600px;margin:0 auto;padding:32px 20px;">'
    + '<main style="background:#ffffff;border:1px solid #dde2dc;border-radius:16px;padding:32px;">'
    + '<p style="margin:0 0 20px;font-size:14px;font-weight:700;letter-spacing:.04em;">JOB RADAR</p>'
    + '<h1 style="margin:0 0 18px;font-size:28px;line-height:1.15;">You’re one step away from joining the Job Radar founding waitlist.</h1>'
    + '<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#323834;">Confirm your email to receive early-access updates and help shape the AI career agent built to find, tailor, apply, and track under your rules.</p>'
    + '<p style="margin:0 0 24px;"><a href="' + safeConfirmUrl + '" style="display:inline-block;min-height:44px;padding:14px 20px;border-radius:12px;background:#79f052;color:#0b0f0d;font-size:16px;font-weight:700;text-decoration:none;line-height:20px;">Confirm my spot</a></p>'
    + '<p style="margin:0 0 20px;font-size:13px;line-height:1.5;color:#68706b;">This confirmation link expires in 24 hours.</p>'
    + '<p style="margin:0;font-size:13px;line-height:1.5;color:#68706b;">You received this because this email address was entered on the Job Radar waitlist. If this was not you, no action is needed.</p>'
    + '<p style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#68706b;"><a href="' + safeUnsubscribeUrl + '" style="color:#323834;">Unsubscribe from Job Radar emails</a> · <a href="' + safePrivacyUrl + '" style="color:#323834;">Read the privacy notice</a></p>'
    + "</main></div></body></html>";
}

function confirmationEmailText(confirmUrl, unsubscribeUrl, privacyUrl) {
  return "You’re one step away from joining the Job Radar founding waitlist.\n\n"
    + "Confirm your email to receive early-access updates and help shape the AI career agent built to find, tailor, apply, and track under your rules.\n\n"
    + "Confirm my spot: " + confirmUrl + "\n\n"
    + "This confirmation link expires in 24 hours.\n\n"
    + "You received this because this email address was entered on the Job Radar waitlist. If this was not you, no action is needed.\n\n"
    + "Unsubscribe: " + unsubscribeUrl + "\n"
    + "Privacy: " + privacyUrl;
}

function isRetryable(error) {
  return error?.name === "rate_limit_exceeded"
    || error?.name === "api_error"
    || error?.statusCode === 429
    || error?.statusCode >= 500;
}

export function createEmailSender(config, options = {}) {
  const resend = options.resend || new Resend(config.resendApiKey);
  const sleep = options.sleep || ((milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)));

  return {
    async sendConfirmation(input) {
      const confirmUrl = config.siteUrl + "/api/confirm?token=" + encodeURIComponent(input.confirmationToken);
      const unsubscribeUrl = config.siteUrl + "/api/unsubscribe?token=" + encodeURIComponent(input.unsubscribeToken);
      const privacyUrl = config.siteUrl + "/privacy";
      const payload = {
        from: config.resendFromEmail,
        to: [input.email],
        subject: SUBJECT,
        html: confirmationEmailHtml(confirmUrl, unsubscribeUrl, privacyUrl),
        text: confirmationEmailText(confirmUrl, unsubscribeUrl, privacyUrl),
        headers: {
          "List-Unsubscribe": "<" + unsubscribeUrl + ">",
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
        tags: [
          { name: "email_type", value: "waitlist_confirmation" },
          { name: "token_version", value: String(input.tokenVersion) },
        ],
      };
      if (config.resendReplyTo) payload.replyTo = [config.resendReplyTo];

      const idempotencyKey = "waitlist-confirmation/" + input.waitlistId + "/" + input.tokenVersion;
      let lastError;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const result = await resend.emails.send(payload, { idempotencyKey });
        if (!result.error) return { id: result.data.id };
        lastError = result.error;
        if (!isRetryable(lastError) || attempt === 2) break;
        await sleep(2 ** attempt * 1000);
      }

      const error = new Error("Confirmation email delivery failed");
      error.code = lastError?.name || "email_delivery_failed";
      throw error;
    },
  };
}
