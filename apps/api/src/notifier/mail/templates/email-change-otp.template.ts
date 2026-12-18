import { OTP_TTL_MS } from '#src/_common/constants/auth.constant.js';
import { ONE_MINUTE } from '#src/_common/constants/time.constant.js';

import type { RenderedEmailBody } from '../../notifier.interface.js';

const OTP_TTL_MINUTES = OTP_TTL_MS / ONE_MINUTE;

export function renderEmailChangeOtp(code: string): RenderedEmailBody {
  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #171717;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Mã xác nhận email mới</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#515151;">
            Nhập mã bên dưới để xác nhận địa chỉ này.
            Mã này sẽ hết hạn sau ${OTP_TTL_MINUTES} phút.
          </p>
          <p style="margin:0 0 24px;font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;color:#121212;">${code}</p>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email — email đăng nhập của bạn sẽ không thay đổi.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Mã xác nhận email mới của bạn là ${code} (có hiệu lực trong ${OTP_TTL_MINUTES} phút). Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email — email đăng nhập của bạn sẽ không thay đổi.`;

  return { html, text };
}
