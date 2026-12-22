import { LINK_TOKEN_TTL_MS } from '#src/_common/constants/auth.constant.js';
import { ONE_HOUR } from '#src/_common/constants/time.constant.js';

import type { RenderedEmailBody } from '../../notifier.interface.js';

const RESET_TTL_HOURS = LINK_TOKEN_TTL_MS / ONE_HOUR;

export function renderPasswordReset(resetUrl: string): RenderedEmailBody {
  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #0b2e38;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Đặt lại mật khẩu</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#515151;">
            Nhấn nút bên dưới để tạo mật khẩu mới.
            Liên kết này sẽ hết hạn sau ${RESET_TTL_HOURS} giờ.
          </p>
          <p style="margin:0 0 24px;text-align:center;">
            <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#0b2e38;color:#ffffff;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none;">
              Đặt lại mật khẩu
            </a>
          </p>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email — mật khẩu của bạn sẽ không thay đổi.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Đặt lại mật khẩu của bạn qua liên kết này (có hiệu lực trong ${RESET_TTL_HOURS} giờ): ${resetUrl}. Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email — mật khẩu của bạn sẽ không thay đổi.`;

  return { html, text };
}
