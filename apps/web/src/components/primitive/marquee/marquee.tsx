'use client';

import type { EmblaCarouselType } from 'embla-carousel';
import AutoScroll from 'embla-carousel-auto-scroll';
import useEmblaCarousel from 'embla-carousel-react';
import { useEffect, useState, type FocusEvent, type ReactNode } from 'react';

import { PlayPauseButton } from '@/components/primitive/play-pause-button/play-pause-button';

import styles from './marquee.module.css';

interface MarqueeProps {
  ariaLabel: string;
  itemList: ReactNode[];
}

export function Marquee({ ariaLabel, itemList }: MarqueeProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, watchDrag: false }, [
    AutoScroll({ speed: 1.33, direction: 'backward' }),
  ]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [blankSlideCount, setBlankSlideCount] = useState(0);
  const [blankSlideWidth, setBlankSlideWidth] = useState(0);
  const itemCount = itemList.length;

  // ===========================================================================
  // FILLING THE TRACK
  // ===========================================================================
  //
  // Adds blank slides after the item slides until the track is wide enough for Embla's `loop`.
  //
  //   item         one entry of itemList
  //   item slide   an <li> holding one item
  //   blank slide  an empty <li> as wide as the widest item slide
  //   slide        an item slide or a blank slide
  //   track        every slide, end to end; track width is the sum of the slide widths
  //   viewport     the visible box, Embla's rootNode()
  //   container    the <ul> holding the track, Embla's containerNode(), as wide as the viewport
  //
  // HOW EMBLA LOOPS
  //
  //   AutoScroll scrolls the track to the right (direction: 'backward').
  //   When a slide leaves the viewport at the right edge,
  //   Embla teleports the slide left again at the left end by the track width,
  //   between the place the slide leaves and the place it lands lie all the other slides.
  //   The teleported slide is the slide that has just left the viewport, B in the diagrams.
  //
  // THE LOOP CHECK
  //
  //   On init and on every reInit, Embla runs the loop check: for every slide it teleports,
  //   the other slides must together be at least as wide as the viewport.
  //   If the check fails, Embla turns `loop` off, and the marquee stands still:
  //   the track starts at the end that AutoScroll scrolls towards.
  //
  //   Embla's docs say only that `loop` falls back to false "if slide content isn't enough".
  //   The check itself is SlideLooper.canLoop() in the embla-carousel 8.6.0 source.
  //
  //   2 ITEM SLIDES, NO BLANK SLIDES: track width 672px, width of the other slides 336px.
  //
  //                       │◄────── viewport 1440px ─────►│
  //   before                                      [  A  ]│[  B  ]
  //   after                                [  B  ][  A  ]│
  //                                           ▲ B lands inside the viewport: the check fails
  //
  //   2 ITEM SLIDES, 4 BLANK SLIDES: track width 2016px, width of the other slides 1680px.
  //
  //                       │◄────── viewport 1440px ─────►│
  //   before          [blank][blank][blank][blank][  A  ]│[  B  ]
  //   after    [  B  ][blank][blank][blank][blank][  A  ]│
  //               ▲ B lands outside the viewport: the check passes
  //
  //   Both diagrams show slides of 336px in a 1440px viewport, at 1 character = 48px.
  //   In "before", B has just left the viewport at the right edge.
  //   In "after", Embla has teleported B.
  //
  // BLANK SLIDE COUNT
  //
  //   fillTrack adds the fewest blank slides that let the track pass the loop check.
  //   The numbers below use 2 item slides of 336px in a 1440px viewport, as in the diagrams.
  //
  //   1. Take the widest item slide.
  //
  //        widest item slide width = 336px
  //
  //   2. Find the min track width: when the widest item slide is teleported,
  //      the other slides must still be at least as wide as the viewport.
  //
  //        min track width = viewport width + widest item slide width
  //                        = 1440 + 336 = 1776px
  //
  //   3. Fill the missing width with blank slides, each as wide as the widest item slide.
  //      When the item slides already reach the min track width, no blank slide is added.
  //
  //        missing width     = min track width - total item slide width
  //                          = 1776 - 672 = 1104px
  //        blank slide count = missing width ÷ widest item slide width, rounded up
  //                          = 1104 ÷ 336 = 3.3, rounded up to 4
  //
  //   The same sizes with other item slide counts:
  //
  //   item slides   total item slide width   missing width   blank slide count   track width
  //   1             336px                    1440px          5                   2016px
  //   2             672px                    1104px          4                   2016px
  //   5             1680px                   96px            1                   2016px
  //   20            6720px                   0px             0                   6720px
  //
  useEffect(() => {
    if (!emblaApi) return;

    function fillTrack(api: EmblaCarouselType) {
      const viewportWidth = api.rootNode().offsetWidth;
      const itemSlideNodeList = api.slideNodes().slice(0, itemCount);
      const itemSlideWidthList = itemSlideNodeList.map((node) => node.offsetWidth);
      const totalItemSlideWidth = itemSlideWidthList.reduce((sum, width) => sum + width, 0);

      // While the marquee is hidden, every item slide width reads 0: there is nothing to fill.
      if (totalItemSlideWidth === 0) return;

      const widestItemSlideWidth = Math.max(...itemSlideWidthList);
      const minTrackWidth = viewportWidth + widestItemSlideWidth;
      const missingWidth = Math.max(0, minTrackWidth - totalItemSlideWidth);
      const nextBlankSlideCount = Math.ceil(missingWidth / widestItemSlideWidth);
      setBlankSlideCount(nextBlankSlideCount);
      setBlankSlideWidth(widestItemSlideWidth);
    }

    fillTrack(emblaApi);
    // Embla fires `reInit` after a slide is added or removed,
    // and after the container or a slide changes size,
    // so fillTrack runs again after every layout change.
    emblaApi.on('reInit', fillTrack);
    return () => {
      emblaApi.off('reInit', fillTrack);
    };
  }, [emblaApi, itemCount]);

  // Plays or stops AutoScroll to match the play/pause button's state isPlaying.
  useEffect(() => {
    if (!emblaApi) return;

    function syncAutoScroll(api: EmblaCarouselType) {
      // A scroll snap is a position Embla can stop the track at.
      // With `loop` off and a track no wider than the viewport, Embla keeps one scroll snap,
      // for example on init, before fillTrack has added the blank slides.
      // AutoScroll skips its setup when there is one scroll snap,
      // calling play() will lead to "Cannot read properties of undefined (reading 'settled')".
      if (api.scrollSnapList().length <= 1) return;

      const autoScroll = api.plugins().autoScroll;
      if (isPlaying) autoScroll.play();
      else autoScroll.stop();
    }

    syncAutoScroll(emblaApi);
    emblaApi.on('reInit', syncAutoScroll);
    return () => {
      emblaApi.off('reInit', syncAutoScroll);
    };
  }, [emblaApi, isPlaying]);

  // Keyboard focus entering the marquee will stop AutoScroll.
  function handleFocus(event: FocusEvent<HTMLElement>) {
    const isEntering = !event.currentTarget.contains(event.relatedTarget);
    if (isEntering && event.target.matches(':focus-visible')) setIsPlaying(false);
  }

  if (itemCount === 0) return null;

  // Blank slides hold no content, so aria-hidden keeps them out of the accessibility tree.
  const blankSlideIndexList = Array.from(
    { length: blankSlideCount },
    (_, blankSlideIndex) => blankSlideIndex,
  );

  return (
    <section aria-label={ariaLabel} onFocus={handleFocus} className={styles.root}>
      <div className={styles.control}>
        <PlayPauseButton
          isPlaying={isPlaying}
          label="scrolling"
          onClick={() => setIsPlaying(!isPlaying)}
        />
      </div>

      <div ref={emblaRef} className={styles.viewport}>
        <ul className={styles.container}>
          {itemList.map((item, itemIndex) => (
            <li key={itemIndex} className={styles.slide}>
              {item}
            </li>
          ))}
          {blankSlideIndexList.map((blankSlideIndex) => (
            <li
              key={blankSlideIndex}
              aria-hidden
              style={{ width: blankSlideWidth }}
              className={styles.slide}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
