import type { RenderedEmailBody } from '../../notifier.interface.js';

export function renderAccountCreated(email: string, loginUrl: string): RenderedEmailBody {
  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #0b2e38;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Tài khoản của bạn đã được tạo</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#515151;">
            Quản trị viên vừa tạo một tài khoản quản trị cho địa chỉ này.
            Mật khẩu do quản trị viên báo trực tiếp cho bạn.
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;font-size:14px;line-height:1.8;color:#121212;">
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Email đăng nhập</td>
              <td style="font-weight:700;">${email}</td>
            </tr>
          </table>
          <p style="margin:0 0 24px;text-align:center;">
            <a href="${loginUrl}" style="display:inline-block;padding:12px 24px;background:#0b2e38;color:#ffffff;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none;">
              Đăng nhập
            </a>
          </p>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            Nếu bạn không chờ đợi email này, hãy liên hệ quản trị viên ngay.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Tài khoản của bạn đã được tạo. Email đăng nhập: ${email}. Mật khẩu do quản trị viên báo trực tiếp cho bạn. Đăng nhập tại: ${loginUrl}. Nếu bạn không chờ đợi email này, hãy liên hệ quản trị viên ngay.`;

  return { html, text };
}
