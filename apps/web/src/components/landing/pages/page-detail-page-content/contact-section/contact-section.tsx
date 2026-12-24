import type { SiteSettingResponse } from '@svntravel/contract';
import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { LuClock, LuMail, LuMapPin, LuPhone } from 'react-icons/lu';

import { formatOpeningHours } from '@/utils/formatter/format-opening-hours';

import { ContactForm } from './contact-form/contact-form';
import styles from './contact-section.module.css';

interface ContactItem {
  label: string;
  icon: IconType;
  value: ReactNode;
}

interface ContactSectionProps {
  siteSetting: SiteSettingResponse | undefined;
  captchaSiteKey: string | null;
}

export function ContactSection({ siteSetting, captchaSiteKey }: ContactSectionProps) {
  const contactEmail = siteSetting?.contactEmail;
  const contactPhone = siteSetting?.contactPhone;
  const formattedOpeningHoursList = formatOpeningHours(siteSetting?.openingHours ?? []);

  const contactItemList: ContactItem[] = [
    {
      label: 'Email',
      icon: LuMail,
      value: contactEmail && (
        <a href={`mailto:${contactEmail}`} className={styles.link}>
          {contactEmail}
        </a>
      ),
    },
    {
      label: 'Phone / WhatsApp',
      icon: LuPhone,
      value: contactPhone && (
        <a href={`tel:${contactPhone}`} className={styles.link}>
          {contactPhone}
        </a>
      ),
    },
    {
      label: 'Address',
      icon: LuMapPin,
      value: siteSetting?.contactAddress,
    },
    {
      label: 'Opening hours (GMT+7)',
      icon: LuClock,
      value:
        formattedOpeningHoursList.length > 0 &&
        formattedOpeningHoursList.map(({ time, days }) => (
          <span key={`${days} ${time}`}>
            {days}: {time}
          </span>
        )),
    },
  ];
  const filledContactItemList = contactItemList.filter(({ value }) => Boolean(value));

  return (
    <div className={styles.section}>
      {filledContactItemList.length > 0 && (
        <div className={styles.infoCard}>
          <h2 className={styles.infoTitle}>Contact information</h2>
          <ul className={styles.infoList}>
            {filledContactItemList.map(({ label, icon: Icon, value }) => (
              <li key={label} className={styles.infoItem}>
                <Icon aria-hidden className={styles.infoIcon} />
                <div className={styles.infoText}>
                  <p className={styles.infoLabel}>{label}</p>
                  <p className={styles.infoValue}>{value}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.formCard}>
        <ContactForm captchaSiteKey={captchaSiteKey} />
      </div>
    </div>
  );
}
