import { LuPause, LuPlay } from 'react-icons/lu';

import styles from './play-pause-button.module.css';

interface PlayPauseButtonProps {
  isPlaying: boolean;
  label: string;
  onClick: () => void;
}

export function PlayPauseButton({ isPlaying, label, onClick }: PlayPauseButtonProps) {
  return (
    <button
      type="button"
      aria-label={`${isPlaying ? 'Stop' : 'Start'} ${label}`}
      onClick={onClick}
      className={styles.button}
    >
      {isPlaying ? (
        <LuPause aria-hidden className={styles.icon} />
      ) : (
        <LuPlay aria-hidden className={styles.icon} />
      )}
    </button>
  );
}
