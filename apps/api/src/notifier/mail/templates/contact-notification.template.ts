import type { RenderedEmailBody } from '../../notifier.interface.js';

interface ContactNotificationInput {
  name: string;
  email: string;
  phone: string;
  message: string | null;
}

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export function renderContactNotification({
  name,
  email,
  phone,
  message,
}: ContactNotificationInput): RenderedEmailBody {
  const messageLine = message ?? 'Không có';

  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #171717;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Liên hệ mới từ website</h1>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;font-size:14px;line-height:1.8;color:#121212;">
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Họ tên</td>
              <td style="font-weight:700;">${escapeHtml(name)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Email</td>
              <td style="font-weight:700;">${escapeHtml(email)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Điện thoại</td>
              <td style="font-weight:700;">${escapeHtml(phone)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;vertical-align:top;">Nội dung</td>
              <td>${escapeHtml(messageLine)}</td>
            </tr>
          </table>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            Email này gửi tự động từ biểu mẫu liên hệ trên website.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Liên hệ mới từ website. Họ tên: ${name}. Email: ${email}. Điện thoại: ${phone}. Nội dung: ${messageLine}.`;

  return { html, text };
}
