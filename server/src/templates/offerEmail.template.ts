const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

interface OfferEmailData {
  customerName: string;
  title: string;
  message: string;
}

export const buildOfferEmail = ({
  customerName,
  title,
  message,
}: OfferEmailData) => {
  const safeName = escapeHtml(customerName);
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  return `
    <div style="background-color:#f4f4f5; padding:24px; font-family:Arial, Helvetica, sans-serif;">
      <div style="max-width:560px; margin:0 auto; background-color:#ffffff; border-radius:8px; overflow:hidden;">
        <div style="height:6px; background-color:#1d4ed8;"></div>

        <div style="padding:32px;">
          <p style="margin:0 0 16px; font-size:16px; color:#111827;">
            Hi ${safeName},
          </p>

          <h2 style="margin:0 0 16px; font-size:20px; color:#1d4ed8;">
            ${safeTitle}
          </h2>

          <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:#374151;">
            ${safeMessage}
          </p>

          <hr style="border:none; border-top:1px solid #e5e7eb; margin:24px 0;" />

          <p style="margin:0; font-size:13px; color:#6b7280;">
            Regards,<br />
            CRM System
          </p>
        </div>
      </div>
    </div>
  `;
};