import { formatCalendarDate } from '#src/_common/utils/formatter/format-calendar-date.js';
import { generateEscapedHtml } from '#src/_common/utils/generator/string-generator/generate-escaped-html.js';

import type { BookingMailContent, RenderedEmailBody } from '../../notifier.interface.js';

const PRICE_FORMATTER = new Intl.NumberFormat('vi-VN');

const formatPrice = (price: number): string => `${PRICE_FORMATTER.format(price)} VND`;

export function renderBookingNotification({
  tourTitle,
  departureDate,
  adultCount,
  childCount,
  adultUnitPrice,
  childUnitPrice,
  totalPrice,
  customerName,
  customerEmail,
  customerPhone,
  customerNote,
}: BookingMailContent): RenderedEmailBody {
  // Example: 2 adults at 2990000 each read "2 × 2.990.000 VND".
  const adultLine = `${adultCount} × ${formatPrice(adultUnitPrice)}`;
  // A tour with no child price takes adults only, so its booking shows the child count alone.
  const childLine =
    childUnitPrice === null
      ? `${childCount}`
      : `${childCount} × ${formatPrice(childUnitPrice)}`;
  const departureDateLine = formatCalendarDate(departureDate);
  const totalPriceLine = formatPrice(totalPrice);
  const noteLine = customerNote ?? 'Không có';

  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #0b2e38;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Booking mới từ website</h1>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;font-size:14px;line-height:1.8;color:#121212;">
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;vertical-align:top;">Tour</td>
              <td style="font-weight:700;">${generateEscapedHtml(tourTitle)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Ngày khởi hành</td>
              <td style="font-weight:700;">${departureDateLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Người lớn</td>
              <td>${adultLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Trẻ em</td>
              <td>${childLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Tổng tiền</td>
              <td style="font-weight:700;">${totalPriceLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Họ tên</td>
              <td style="font-weight:700;">${generateEscapedHtml(customerName)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Email</td>
              <td style="font-weight:700;">${generateEscapedHtml(customerEmail)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Điện thoại</td>
              <td style="font-weight:700;">${generateEscapedHtml(customerPhone)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;vertical-align:top;">Ghi chú</td>
              <td>${generateEscapedHtml(noteLine)}</td>
            </tr>
          </table>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            Email này gửi tự động từ biểu mẫu đặt tour trên website.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Booking mới từ website. Tour: ${tourTitle}. Ngày khởi hành: ${departureDateLine}. Người lớn: ${adultLine}. Trẻ em: ${childLine}. Tổng tiền: ${totalPriceLine}. Họ tên: ${customerName}. Email: ${customerEmail}. Điện thoại: ${customerPhone}. Ghi chú: ${noteLine}.`;

  return { html, text };
}
