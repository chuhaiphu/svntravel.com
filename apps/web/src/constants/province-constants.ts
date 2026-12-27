import { PROVINCE, type Province } from '@svntravel/contract';

export const ProvinceDisplay: Record<Province, string> = {
  [PROVINCE.HA_NOI]: 'Ha Noi',
  [PROVINCE.HUE]: 'Hue',
  [PROVINCE.QUANG_NINH]: 'Quang Ninh',
  [PROVINCE.CAO_BANG]: 'Cao Bang',
  [PROVINCE.LANG_SON]: 'Lang Son',
  [PROVINCE.LAI_CHAU]: 'Lai Chau',
  [PROVINCE.DIEN_BIEN]: 'Dien Bien',
  [PROVINCE.SON_LA]: 'Son La',
  [PROVINCE.THANH_HOA]: 'Thanh Hoa',
  [PROVINCE.NGHE_AN]: 'Nghe An',
  [PROVINCE.HA_TINH]: 'Ha Tinh',
  [PROVINCE.TUYEN_QUANG]: 'Tuyen Quang',
  [PROVINCE.LAO_CAI]: 'Lao Cai',
  [PROVINCE.THAI_NGUYEN]: 'Thai Nguyen',
  [PROVINCE.PHU_THO]: 'Phu Tho',
  [PROVINCE.BAC_NINH]: 'Bac Ninh',
  [PROVINCE.HUNG_YEN]: 'Hung Yen',
  [PROVINCE.HAI_PHONG]: 'Hai Phong',
  [PROVINCE.NINH_BINH]: 'Ninh Binh',
  [PROVINCE.QUANG_TRI]: 'Quang Tri',
  [PROVINCE.DA_NANG]: 'Da Nang',
  [PROVINCE.QUANG_NGAI]: 'Quang Ngai',
  [PROVINCE.GIA_LAI]: 'Gia Lai',
  [PROVINCE.KHANH_HOA]: 'Khanh Hoa',
  [PROVINCE.LAM_DONG]: 'Lam Dong',
  [PROVINCE.DAK_LAK]: 'Dak Lak',
  [PROVINCE.HO_CHI_MINH]: 'Ho Chi Minh',
  [PROVINCE.DONG_NAI]: 'Dong Nai',
  [PROVINCE.TAY_NINH]: 'Tay Ninh',
  [PROVINCE.CAN_THO]: 'Can Tho',
  [PROVINCE.VINH_LONG]: 'Vinh Long',
  [PROVINCE.DONG_THAP]: 'Dong Thap',
  [PROVINCE.CA_MAU]: 'Ca Mau',
  [PROVINCE.AN_GIANG]: 'An Giang',
};

// The CMS and the landing list the provinces from A to Z.
export const PROVINCE_OPTION_LIST = Object.values(PROVINCE)
  .map((province) => ({ value: province, label: ProvinceDisplay[province] }))
  .sort((a, b) => a.label.localeCompare(b.label));
