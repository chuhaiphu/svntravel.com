'use client';

import type { EmblaCarouselType } from 'embla-carousel';
import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import { useEffect, useId, useState, type FocusEvent, type ReactNode } from 'react';

import { PlayPauseButton } from '@/components/primitive/play-pause-button/play-pause-button';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './carousel.module.css';

export interface CarouselClassNames {
  root?: string;
}

interface CarouselProps {
  ariaLabel: string;
  slideList: ReactNode[];
  classNames?: CarouselClassNames;
}

export function Carousel({ ariaLabel, slideList, classNames }: CarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ playOnInit: true, stopOnFocusIn: false, stopOnInteraction: false, delay: 3000 }),
  ]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const slideContainerId = useId();
  const slideCount = slideList.length;
  const rootClassName = generateClassNames(classNames?.root, styles.root);

  useEffect(() => {
    if (!emblaApi) return;

    function syncAutoplay(api: EmblaCarouselType) {
      const autoplay = api.plugins().autoplay;
      if (isPlaying) autoplay.play();
      else autoplay.stop();
    }

    syncAutoplay(emblaApi);
    emblaApi.on('reInit', syncAutoplay);
    return () => {
      emblaApi.off('reInit', syncAutoplay);
    };
  }, [emblaApi, isPlaying]);

  useEffect(() => {
    if (!emblaApi) return;

    function handleSelect(api: EmblaCarouselType) {
      setSelectedIndex(api.selectedScrollSnap());
    }

    function handlePointerUp() {
      setIsPlaying(true);
    }

    emblaApi
      .on('select', handleSelect)
      .on('reInit', handleSelect)
      .on('pointerUp', handlePointerUp);
    return () => {
      emblaApi
        .off('select', handleSelect)
        .off('reInit', handleSelect)
        .off('pointerUp', handlePointerUp);
    };
  }, [emblaApi]);

  function scrollToSlide(index: number) {
    if (!emblaApi) return;
    emblaApi.scrollTo((index + slideCount) % slideCount);
    emblaApi.plugins().autoplay.reset();
  }

  function handleFocus(event: FocusEvent<HTMLElement>) {
    const isEntering = !event.currentTarget.contains(event.relatedTarget);
    if (isEntering && event.target.matches(':focus-visible')) setIsPlaying(false);
  }

  if (slideCount < 2) return <div className={rootClassName}>{slideList[0]}</div>;

  return (
    <section
      aria-roledescription="slideshow"
      aria-label={ariaLabel}
      onFocus={handleFocus}
      className={rootClassName}
    >
      <div className={styles.control}>
        <PlayPauseButton
          isPlaying={isPlaying}
          label="slideshow"
          onClick={() => setIsPlaying(!isPlaying)}
        />
      </div>

      <div className={styles.dotList}>
        {slideList.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Go to slide ${index + 1}`}
            aria-controls={slideContainerId}
            aria-current={index === selectedIndex ? 'true' : undefined}
            onClick={() => scrollToSlide(index)}
            className={styles.dot}
          />
        ))}
      </div>

      <div ref={emblaRef} className={styles.viewport}>
        <div
          id={slideContainerId}
          aria-live={isPlaying ? 'off' : 'polite'}
          className={styles.container}
        >
          {slideList.map((slide, index) => (
            <div
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${slideCount}`}
              className={styles.slide}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
