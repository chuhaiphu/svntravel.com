import {
  MAIL_DELIVERY_FAILURE_REASON,
  type MailDeliveryFailureReason,
} from '@svntravel/contract';

export const MailDeliveryFailureReasonDisplay: Record<MailDeliveryFailureReason, string> = {
  [MAIL_DELIVERY_FAILURE_REASON.SENDER_UNAVAILABLE]:
    'The SMTP server could not be reached or asked to try again later. Check the host, port and SSL/TLS setting, then send again.',
  [MAIL_DELIVERY_FAILURE_REASON.SENDER_FAULT]:
    'The SMTP server refused to send. Check the username, password and sender email.',
  [MAIL_DELIVERY_FAILURE_REASON.RECIPIENT_UNREACHABLE]:
    'The SMTP server rejected the recipient address.',
};
