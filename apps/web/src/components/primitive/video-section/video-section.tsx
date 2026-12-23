'use client';

import { useState } from 'react';
import { BsYoutube } from 'react-icons/bs';

import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './video-section.module.css';

function parseEmbeddedUrl(url: string | null | undefined): string | null {
  try {
    if (!url) {
      return null;
    }
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace('www.', '');

    if (hostname === 'youtube.com' || hostname === 'youtu.be') {
      if (hostname === 'youtu.be') {
        return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`;
      }

      const videoId = parsed.searchParams.get('v');
      if (videoId) {
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }

      if (parsed.pathname.startsWith('/embed/')) {
        if (hostname === 'youtube.com' || hostname === 'www.youtube.com') {
          const embedId = parsed.pathname.split('/embed/')[1]?.split('?')[0];
          if (embedId) {
            return `https://www.youtube-nocookie.com/embed/${embedId}${parsed.search}`;
          }
        }
        return url;
      }

      if (parsed.pathname.startsWith('/shorts/')) {
        const shortId = parsed.pathname.split('/shorts/')[1]?.split('?')[0];
        if (shortId) {
          return `https://www.youtube-nocookie.com/embed/${shortId}`;
        }
      }
    }

    if (hostname === 'vimeo.com') {
      const videoId = parsed.pathname.split('/')[1];
      if (videoId) {
        return `https://player.vimeo.com/video/${videoId}`;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function parseVideoThumbnailUrl(url: string | null | undefined): string | null {
  try {
    if (!url) {
      return null;
    }
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace('www.', '');

    if (hostname !== 'youtube.com' && hostname !== 'youtu.be') {
      return null;
    }

    let videoId: string | undefined;
    if (hostname === 'youtu.be') {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.searchParams.get('v')) {
      videoId = parsed.searchParams.get('v') ?? undefined;
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/embed/')[1]?.split('?')[0];
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/shorts/')[1]?.split('?')[0];
    }

    if (!videoId) {
      return null;
    }

    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  } catch {
    return null;
  }
}

export interface VideoSectionClassNames {
  root?: string;
}

interface VideoSectionProps {
  url: string;
  title: string;
  thumbnailUrl?: string;
  classNames?: VideoSectionClassNames;
}

export function VideoSection({ url, title, thumbnailUrl, classNames }: VideoSectionProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const embedUrl = parseEmbeddedUrl(url);

  if (!embedUrl) return null;

  const posterUrl = thumbnailUrl ?? parseVideoThumbnailUrl(url);
  const autoplayEmbedUrl = embedUrl + (embedUrl.includes('?') ? '&autoplay=1' : '?autoplay=1');

  return (
    <div className={generateClassNames(classNames?.root, styles.root)}>
      {isPlaying ? (
        <iframe
          loading="lazy"
          src={autoplayEmbedUrl}
          title={title}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className={styles.frame}
        />
      ) : (
        <button
          type="button"
          className={generateClassNames(styles.play, !thumbnailUrl && styles.youtubePoster)}
          style={posterUrl ? { backgroundImage: `url(${posterUrl})` } : undefined}
          onClick={() => setIsPlaying(true)}
          aria-label={`Play video: ${title}`}
        >
          <BsYoutube aria-hidden className={styles.playIcon} />
        </button>
      )}
    </div>
  );
}
