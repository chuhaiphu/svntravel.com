import { ONE_MINUTE } from './time.constant.js';

export const DEFAULT_THROTTLE = { limit: 60, ttl: ONE_MINUTE };

export const SIGN_IN_THROTTLE = { limit: 5, ttl: ONE_MINUTE };
export const FORGOT_PASSWORD_THROTTLE = { limit: 3, ttl: 15 * ONE_MINUTE };
export const CONTACT_SUBMISSION_THROTTLE = { limit: 5, ttl: 10 * ONE_MINUTE };
export const ARTICLE_VIEW_THROTTLE = { limit: 60, ttl: ONE_MINUTE };
export const ARTICLE_LIKE_THROTTLE = { limit: 30, ttl: ONE_MINUTE };
export const TOUR_VIEW_THROTTLE = { limit: 60, ttl: ONE_MINUTE };
export const TOUR_LIKE_THROTTLE = { limit: 30, ttl: ONE_MINUTE };
export const BOOKING_THROTTLE = { limit: 5, ttl: 10 * ONE_MINUTE };
export const CUSTOM_TOUR_REQUEST_THROTTLE = { limit: 5, ttl: 10 * ONE_MINUTE };
