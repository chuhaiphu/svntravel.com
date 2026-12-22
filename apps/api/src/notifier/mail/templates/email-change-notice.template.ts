import type { RenderedEmailBody } from '../../notifier.interface.js';

export function renderEmailChangeNotice(newEmail: string): RenderedEmailBody {
  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #0b2e38;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Yêu cầu đổi email</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#515151;">
            Có yêu cầu đổi email đăng nhập của tài khoản này.
            Địa chỉ hiện tại vẫn dùng được cho tới khi yêu cầu được xác nhận.
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;font-size:14px;line-height:1.8;color:#121212;">
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Địa chỉ mới</td>
              <td style="font-weight:700;">${newEmail}</td>
            </tr>
          </table>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            Nếu bạn không yêu cầu việc này, hãy đổi mật khẩu ngay.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Yêu cầu đổi email. Có yêu cầu đổi email đăng nhập của tài khoản này sang ${newEmail}. Địa chỉ hiện tại vẫn dùng được cho tới khi yêu cầu được xác nhận. Nếu bạn không yêu cầu việc này, hãy đổi mật khẩu ngay.`;

  return { html, text };
}
