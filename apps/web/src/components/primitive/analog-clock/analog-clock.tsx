import styles from './analog-clock.module.css';

const HOUR_LIST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DEGREES_PER_HOUR = 30;
const DEGREES_PER_MINUTE = 6;
const DEGREES_PER_SECOND = 6;

interface AnalogClockProps {
  hour: number;
  minute: number;
  second?: number;
  hasSecondHand?: boolean;
  hasNumbers?: boolean;
}

export function AnalogClock({
  hour,
  minute,
  second = 0,
  hasSecondHand = false,
  hasNumbers = false,
}: AnalogClockProps) {
  // The hour and minute hands also stand between two marks, e.g. at 10:30 the hour hand is halfway to 11.
  const hourAngle = (hour + minute / 60) * DEGREES_PER_HOUR;
  const minuteAngle = (minute + second / 60) * DEGREES_PER_MINUTE;
  const secondAngle = second * DEGREES_PER_SECOND;

  // The viewBox puts the point 0,0 at the centre of the clock.
  // Each part is drawn as it looks at 12 o'clock, then turned around that point.
  // A number then turns back by the same angle, so it stays upright.
  return (
    <svg viewBox="-50 -50 100 100" strokeLinecap="round" aria-hidden className={styles.root}>
      <circle r={48} strokeWidth={4} className={styles.face} />
      {HOUR_LIST.map((hourMark) => (
        <g key={hourMark} transform={`rotate(${hourMark * DEGREES_PER_HOUR})`}>
          <line y1={-42} y2={-36} strokeWidth={3} className={styles.tick} />
          {hasNumbers && (
            <text
              y={-28}
              fontSize={11}
              fontWeight={500}
              textAnchor="middle"
              dominantBaseline="central"
              transform={`rotate(${-hourMark * DEGREES_PER_HOUR} 0 -28)`}
              className={styles.number}
            >
              {hourMark}
            </text>
          )}
        </g>
      ))}
      <line
        y2={-20}
        strokeWidth={5}
        transform={`rotate(${hourAngle})`}
        className={styles.hourHand}
      />
      <line
        y2={-33}
        strokeWidth={3.5}
        transform={`rotate(${minuteAngle})`}
        className={styles.minuteHand}
      />
      {hasSecondHand && (
        <line
          y1={8}
          y2={-36}
          strokeWidth={2}
          transform={`rotate(${secondAngle})`}
          className={styles.secondHand}
        />
      )}
    </svg>
  );
}
