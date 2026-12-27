import { TravelerCountInput } from '@/components/landing/_shared/traveler-count-input/traveler-count-input';
import { formatPrice } from '@/utils/formatter/format-price';

import styles from './traveler-row.module.css';

interface TravelerRowProps {
  name: string;
  ageLabel: string;
  unitPrice: number;
  // The price without the discount, omitted for a price that has no discount.
  originalPrice?: number;
  countMin: number;
  count: number | null;
  onCountChange: (count: number | null) => void;
  countError?: string;
}

export function TravelerRow({
  name,
  ageLabel,
  unitPrice,
  originalPrice,
  countMin,
  count,
  onCountChange,
  countError,
}: TravelerRowProps) {
  const totalPrice = unitPrice * (count ?? 0);

  return (
    <div className={styles.row}>
      <p>
        {name}
        <span className={styles.age}>{ageLabel}</span>
      </p>

      <p className={styles.price}>
        {unitPrice === 0 ? (
          'Free'
        ) : (
          <>
            ₫{formatPrice(unitPrice)}
            {originalPrice !== undefined && (
              <s className={styles.originalPrice}>₫{formatPrice(originalPrice)}</s>
            )}
            <span className={styles.unit}>per person</span>
          </>
        )}
      </p>

      <TravelerCountInput
        ariaLabel={name}
        min={countMin}
        value={count}
        onValueChange={onCountChange}
        error={countError}
        classNames={{ wrapper: styles.counter, error: styles.error }}
      />

      <strong className={styles.totalPrice}>₫{formatPrice(totalPrice)}</strong>
    </div>
  );
}
