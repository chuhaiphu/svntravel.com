import type { MailIntent, SendOutcome } from '../notifier.interface.js';

export abstract class MailService {
  abstract send(email: string, intent: MailIntent): Promise<SendOutcome>;
}
