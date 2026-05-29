import { config } from "@/lib/config";
import { formatCedi, formatMonth, firstName } from "@/lib/utils";

/**
 * Shared email shell. Keeps every transactional email consistent and
 * matches the brand palette. Dignity-first copy throughout.
 */
function layout(args: { title: string; preheader?: string; body: string }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escape(args.title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#F4F6FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#11233B;">
    ${args.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escape(args.preheader)}</div>` : ""}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;box-shadow:0 4px 24px -8px rgba(30,58,95,0.12);overflow:hidden;">
            <tr>
              <td style="background:#1E3A5F;color:#fff;padding:24px 32px;">
                <div style="font-size:14px;letter-spacing:0.1em;text-transform:uppercase;opacity:0.85;">${escape(config.appName)}</div>
                <div style="font-size:20px;font-weight:700;margin-top:4px;">Year Group 2008 · Busua D/A JSS</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;line-height:1.6;font-size:16px;">
                ${args.body}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background:#FAF6EE;color:#6B7280;font-size:13px;">
                You are receiving this because you are a member of ${escape(config.appName)}.
                Reply to this email if anything looks wrong — we will help you put it right.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:#1E3A5F;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;">${escape(label)}</a>`;
}

export const emailTemplates = {
  welcome(args: { name: string; loginUrl: string }) {
    return {
      subject: `Welcome to ${config.appName}, ${firstName(args.name)}`,
      html: layout({
        title: `Welcome to ${config.appName}`,
        preheader: "Your account is ready. We're glad you're here.",
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:24px;margin:0 0 12px;">Welcome home.</h1>
          <p>Hi ${escape(firstName(args.name))},</p>
          <p>Your account on the Old Skull Association portal is now active. From here you can track your monthly contributions, submit welfare requests, RSVP to the annual get-together, and stay close to the family.</p>
          <p style="margin:24px 0;">${button(args.loginUrl, "Sign in to the portal")}</p>
          <p>Together, we keep the spirit of Busua D/A JSS 2008 alive.</p>
        `,
      }),
    };
  },

  contributionReminder(args: {
    name: string;
    month: string;
    amount: number;
    payUrl: string;
  }) {
    return {
      subject: `A gentle reminder · ${formatMonth(args.month)} contribution`,
      html: layout({
        title: "Contribution reminder",
        preheader: `Your ${formatMonth(args.month)} contribution of ${formatCedi(args.amount)} is outstanding.`,
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:22px;margin:0 0 12px;">A gentle reminder</h1>
          <p>Hi ${escape(firstName(args.name))},</p>
          <p>Your <strong>${escape(formatMonth(args.month))}</strong> contribution of <strong>${formatCedi(args.amount)}</strong> has not yet been recorded. Every cedi goes directly into welfare and our annual gathering — thank you for keeping the circle whole.</p>
          <p style="margin:24px 0;">${button(args.payUrl, "Pay now in seconds")}</p>
          <p>If you have already paid, kindly ignore this message — it crossed paths with your transaction.</p>
        `,
      }),
    };
  },

  contributionReceipt(args: {
    name: string;
    month: string;
    amount: number;
    reference: string;
    paidAt: string;
  }) {
    return {
      subject: `Receipt · ${formatMonth(args.month)} contribution`,
      html: layout({
        title: "Contribution received",
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:22px;margin:0 0 12px;">Thank you, ${escape(firstName(args.name))}</h1>
          <p>We have received your <strong>${escape(formatMonth(args.month))}</strong> contribution. Here is your receipt for safekeeping:</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0 24px;font-size:15px;">
            <tr><td style="padding:8px 0;color:#6B7280;">Amount</td><td style="padding:8px 0;text-align:right;font-weight:600;">${formatCedi(args.amount)}</td></tr>
            <tr><td style="padding:8px 0;color:#6B7280;">Month</td><td style="padding:8px 0;text-align:right;">${escape(formatMonth(args.month))}</td></tr>
            <tr><td style="padding:8px 0;color:#6B7280;">Reference</td><td style="padding:8px 0;text-align:right;font-family:monospace;">${escape(args.reference)}</td></tr>
            <tr><td style="padding:8px 0;color:#6B7280;">Paid at</td><td style="padding:8px 0;text-align:right;">${escape(args.paidAt)}</td></tr>
          </table>
          <p>Your support keeps us close — and ready when one of us needs the family most.</p>
        `,
      }),
    };
  },

  welfareReceived(args: { name: string; title: string; status: string }) {
    return {
      subject: `Welfare request received · ${args.title}`,
      html: layout({
        title: "Welfare request received",
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:22px;margin:0 0 12px;">We hear you</h1>
          <p>Hi ${escape(firstName(args.name))},</p>
          <p>Your welfare request — <strong>${escape(args.title)}</strong> — has been received and is now <em>${escape(args.status)}</em>. A member of the executive will review it shortly.</p>
          <p>If your situation changes, you can update or withdraw the request from your dashboard.</p>
        `,
      }),
    };
  },

  welfareUpdate(args: {
    name: string;
    title: string;
    status: string;
    note?: string;
  }) {
    return {
      subject: `Welfare update · ${args.title}`,
      html: layout({
        title: "Welfare update",
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:22px;margin:0 0 12px;">Update on your request</h1>
          <p>Hi ${escape(firstName(args.name))},</p>
          <p>Your welfare request — <strong>${escape(args.title)}</strong> — is now marked as <strong>${escape(args.status)}</strong>.</p>
          ${args.note ? `<p style="background:#FAF6EE;border-left:3px solid #1E3A5F;padding:12px 16px;margin:16px 0;">${escape(args.note)}</p>` : ""}
          <p>You can see the full history on your dashboard at any time.</p>
        `,
      }),
    };
  },

  announcement(args: { title: string; content: string; ctaUrl?: string }) {
    return {
      subject: args.title,
      html: layout({
        title: args.title,
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:22px;margin:0 0 12px;">${escape(args.title)}</h1>
          <div style="white-space:pre-wrap;">${escape(args.content)}</div>
          ${args.ctaUrl ? `<p style="margin:24px 0;">${button(args.ctaUrl, "Open the portal")}</p>` : ""}
        `,
      }),
    };
  },

  eventReminder(args: {
    name: string;
    eventTitle: string;
    eventDate: string;
    location: string;
    rsvpUrl: string;
  }) {
    return {
      subject: `Reminder · ${args.eventTitle}`,
      html: layout({
        title: args.eventTitle,
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:22px;margin:0 0 12px;">${escape(args.eventTitle)}</h1>
          <p>Hi ${escape(firstName(args.name))}, here is a gentle nudge ahead of our gathering.</p>
          <p><strong>When:</strong> ${escape(args.eventDate)}<br><strong>Where:</strong> ${escape(args.location)}</p>
          <p style="margin:24px 0;">${button(args.rsvpUrl, "Confirm your attendance")}</p>
        `,
      }),
    };
  },

  birthday(args: { name: string }) {
    return {
      subject: `Happy birthday, ${firstName(args.name)}`,
      html: layout({
        title: "Happy birthday",
        body: `
          <h1 style="font-family:Nunito,sans-serif;font-size:24px;margin:0 0 12px;">Happy birthday, ${escape(firstName(args.name))}!</h1>
          <p>From all of us at the Old Skull Association — wishing you a year filled with health, joy, progress, and quiet wins.</p>
          <p>You belong here. Always.</p>
        `,
      }),
    };
  },
};
