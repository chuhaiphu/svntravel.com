import type { RenderedEmailBody } from '../../notifier.interface.js';

export function renderSmtpTest(): RenderedEmailBody {
  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #0b2e38;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Thử cấu hình email</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#515151;">
            Nhận được email này nghĩa là cấu hình SMTP đang hoạt động.
          </p>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            Email này gửi từ màn hình cấu hình email trong trang quản trị.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Thử cấu hình email. Nhận được email này nghĩa là cấu hình SMTP đang hoạt động.`;

  return { html, text };
}
