import { PROVINCE, ROOM_TYPE, type Province, type RoomType } from '@svntravel/contract';

import { formatCalendarDate } from '#src/_common/utils/formatter/format-calendar-date.js';
import { generateEscapedHtml } from '#src/_common/utils/generator/string-generator/generate-escaped-html.js';

import type {
  CustomTourRequestMailContent,
  RenderedEmailBody,
} from '../../notifier.interface.js';

// The Vietnamese name of each province, with diacritics, that the staff notification shows.
const VIETNAMESE_NAME_BY_PROVINCE: Record<Province, string> = {
  [PROVINCE.HA_NOI]: 'Hà Nội',
  [PROVINCE.HUE]: 'Huế',
  [PROVINCE.QUANG_NINH]: 'Quảng Ninh',
  [PROVINCE.CAO_BANG]: 'Cao Bằng',
  [PROVINCE.LANG_SON]: 'Lạng Sơn',
  [PROVINCE.LAI_CHAU]: 'Lai Châu',
  [PROVINCE.DIEN_BIEN]: 'Điện Biên',
  [PROVINCE.SON_LA]: 'Sơn La',
  [PROVINCE.THANH_HOA]: 'Thanh Hóa',
  [PROVINCE.NGHE_AN]: 'Nghệ An',
  [PROVINCE.HA_TINH]: 'Hà Tĩnh',
  [PROVINCE.TUYEN_QUANG]: 'Tuyên Quang',
  [PROVINCE.LAO_CAI]: 'Lào Cai',
  [PROVINCE.THAI_NGUYEN]: 'Thái Nguyên',
  [PROVINCE.PHU_THO]: 'Phú Thọ',
  [PROVINCE.BAC_NINH]: 'Bắc Ninh',
  [PROVINCE.HUNG_YEN]: 'Hưng Yên',
  [PROVINCE.HAI_PHONG]: 'Hải Phòng',
  [PROVINCE.NINH_BINH]: 'Ninh Bình',
  [PROVINCE.QUANG_TRI]: 'Quảng Trị',
  [PROVINCE.DA_NANG]: 'Đà Nẵng',
  [PROVINCE.QUANG_NGAI]: 'Quảng Ngãi',
  [PROVINCE.GIA_LAI]: 'Gia Lai',
  [PROVINCE.KHANH_HOA]: 'Khánh Hòa',
  [PROVINCE.LAM_DONG]: 'Lâm Đồng',
  [PROVINCE.DAK_LAK]: 'Đắk Lắk',
  [PROVINCE.HO_CHI_MINH]: 'Hồ Chí Minh',
  [PROVINCE.DONG_NAI]: 'Đồng Nai',
  [PROVINCE.TAY_NINH]: 'Tây Ninh',
  [PROVINCE.CAN_THO]: 'Cần Thơ',
  [PROVINCE.VINH_LONG]: 'Vĩnh Long',
  [PROVINCE.DONG_THAP]: 'Đồng Tháp',
  [PROVINCE.CA_MAU]: 'Cà Mau',
  [PROVINCE.AN_GIANG]: 'An Giang',
};

const NAME_BY_ROOM_TYPE: Record<RoomType, string> = {
  [ROOM_TYPE.STANDARD]: 'Standard',
  [ROOM_TYPE.SUPERIOR]: 'Superior',
  [ROOM_TYPE.DELUXE]: 'Deluxe',
  [ROOM_TYPE.FAMILY]: 'Family',
  [ROOM_TYPE.SUITE]: 'Suite',
};

const NONE_LINE = 'Không có';

export function renderCustomTourRequestNotification({
  departureDate,
  returnDate,
  adultCount,
  childCount,
  provinces,
  tourCategoryTitles,
  hotelStarRating,
  roomType,
  customerName,
  customerEmail,
  customerPhone,
  customerNote,
}: CustomTourRequestMailContent): RenderedEmailBody {
  const departureDateLine = formatCalendarDate(departureDate);
  const returnDateLine = formatCalendarDate(returnDate);

  // Example: ['LAO_CAI', 'HA_NOI'] reads "Lào Cai, Hà Nội".
  const provinceNameList = provinces.map((province) => VIETNAMESE_NAME_BY_PROVINCE[province]);
  const provinceLine = provinceNameList.length > 0 ? provinceNameList.join(', ') : NONE_LINE;
  const tourCategoryLine =
    tourCategoryTitles.length > 0 ? tourCategoryTitles.join(', ') : NONE_LINE;
  const hotelStarRatingLine = hotelStarRating === null ? NONE_LINE : `${hotelStarRating} sao`;
  const roomTypeLine = roomType === null ? NONE_LINE : NAME_BY_ROOM_TYPE[roomType];
  const noteLine = customerNote ?? NONE_LINE;

  const html = `<!doctype html>
<html lang="vi">
  <body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#121212;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;border-top:3px solid #0b2e38;padding:32px;">
      <tr>
        <td>
          <h1 style="margin:0 0 16px;font-size:20px;color:#121212;">Yêu cầu thiết kế tour mới từ website</h1>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;font-size:14px;line-height:1.8;color:#121212;">
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Ngày đi</td>
              <td style="font-weight:700;">${departureDateLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Ngày về</td>
              <td style="font-weight:700;">${returnDateLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Người lớn</td>
              <td>${adultCount}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Trẻ em</td>
              <td>${childCount}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;vertical-align:top;">Tỉnh thành</td>
              <td>${provinceLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;vertical-align:top;">Danh mục quan tâm</td>
              <td>${generateEscapedHtml(tourCategoryLine)}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Hạng khách sạn</td>
              <td>${hotelStarRatingLine}</td>
            </tr>
            <tr>
              <td style="padding:0 12px 0 0;color:#515151;white-space:nowrap;">Loại phòng</td>
              <td>${roomTypeLine}</td>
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
            Email này gửi tự động từ biểu mẫu yêu cầu thiết kế tour trên website.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Yêu cầu thiết kế tour mới từ website. Ngày đi: ${departureDateLine}. Ngày về: ${returnDateLine}. Người lớn: ${adultCount}. Trẻ em: ${childCount}. Tỉnh thành: ${provinceLine}. Danh mục quan tâm: ${tourCategoryLine}. Hạng khách sạn: ${hotelStarRatingLine}. Loại phòng: ${roomTypeLine}. Họ tên: ${customerName}. Email: ${customerEmail}. Điện thoại: ${customerPhone}. Ghi chú: ${noteLine}.`;

  return { html, text };
}
