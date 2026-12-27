import { formatFullDate } from '#src/_common/utils/formatter/format-full-date.js';
import { generateEscapedHtml } from '#src/_common/utils/generator/string-generator/generate-escaped-html.js';

import type {
  CustomTourRequestMailContent,
  RenderedEmailBody,
} from '../../notifier.interface.js';

// The customer typed the address this email goes to,
// so it repeats the checked request values and leaves out the free-text note.
export function renderCustomTourRequestConfirmation({
  departureDate,
  returnDate,
  adultCount,
  childCount,
  customerName,
}: CustomTourRequestMailContent): RenderedEmailBody {
  const departureDateLine = formatFullDate(departureDate);
  const returnDateLine = formatFullDate(returnDate);

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #0b2e38;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">We have received your custom tour request</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#515151;">
            Thank you, ${generateEscapedHtml(customerName)}.
            Our team will design a trip for your dates and contact you soon.
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;font-size:14px;line-height:1.8;color:#121212;">
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;vertical-align:top;">Departure date</td>
              <td style="font-weight:700;">${departureDateLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;vertical-align:top;">Return date</td>
              <td style="font-weight:700;">${returnDateLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Adults</td>
              <td>${adultCount}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Children</td>
              <td>${childCount}</td>
            </tr>
          </table>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#a2a2a2;">
            This email was sent automatically after a custom tour was requested with this address.
            If you did not send this request, you can ignore this email.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `We have received your custom tour request. Thank you, ${customerName}. Our team will design a trip for your dates and contact you soon. Departure date: ${departureDateLine}. Return date: ${returnDateLine}. Adults: ${adultCount}. Children: ${childCount}. If you did not send this request, you can ignore this email.`;

  return { html, text };
}
