import {
  ArrowLeft,
  ArrowRight,
  type LucideIcon,
  Pause,
  Play,
  X,
} from "lucide-react";
import { type ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { FormattedMessage, defineMessages, useIntl } from "react-intl";

import PhoneFrame from "@/components/common/PhoneFrame";
import type { StoryCard } from "@/components/views/StoryView/cards/catalog";
import ProgressBar from "@/components/views/StoryView/components/ProgressBar";
import { StoryPlaybackContext } from "@/components/views/StoryView/contexts/StoryPlayback";
import {
  type Reveal,
  useCardReveal,
} from "@/components/views/StoryView/hooks/useCardReveal";
import { useStoryGestures } from "@/components/views/StoryView/hooks/useStoryGestures";
import { useEventListener } from "@/hooks/useEventListener";
import { useIsPhoneLandscape } from "@/hooks/useIsPhoneLandscape";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { Point } from "@/types/geometry";

const MESSAGES = defineMessages({
  play: {
    id: "StoryView.Story.play",
    defaultMessage: "Play",
  },
  pause: {
    id: "StoryView.Story.pause",
    defaultMessage: "Pause",
  },
  close: {
    id: "StoryView.Story.close",
    defaultMessage: "Close",
  },
  previous: {
    id: "StoryView.Story.previous",
    defaultMessage: "Previous card",
  },
  next: {
    id: "StoryView.Story.next",
    defaultMessage: "Next card",
  },
});

export interface SummaryControls {
  replay: () => void;
}

/** The card being left, kept on screen while the next one reveals. */
interface PreviousCard extends Reveal {
  index: number;
}

interface Navigation {
  index: number;
  previous: PreviousCard | null;
}

interface ToggleFlashState {
  key: number;
  isPaused: boolean;
}

interface StoryProps {
  cards: StoryCard[];
  title: string;
  renderSummary: (controls: SummaryControls) => ReactNode;
  onClose: () => void;
}

interface PlayPauseIconProps {
  showPauseIcon: boolean;
  className: string;
}

function PlayPauseIcon({ showPauseIcon, className }: PlayPauseIconProps) {
  const Icon = showPauseIcon ? Pause : Play;

  return <Icon className={className} fill="currentColor" stroke="none" />;
}

interface NavButtonProps {
  icon: LucideIcon;
  label: string;
  disabled: boolean;
  onClick: () => void;
}

function NavButton({ icon: Icon, label, disabled, onClick }: NavButtonProps) {
  return (
    <button
      type="button"
      // Clicking doesn't focus the arrows, so space keeps toggling play/pause.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="hidden size-13 shrink-0 items-center justify-center rounded-full bg-paper text-ink disabled:opacity-30 desktop:flex"
    >
      <Icon className="size-6" strokeWidth={3} />
    </button>
  );
}

interface ToggleFlashProps {
  isPaused: boolean;
  onDone: () => void;
}

function ToggleFlash({ isPaused, onDone }: ToggleFlashProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="toggle-flash"
      data-paused={isPaused}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
    >
      <div
        className="flex size-28 animate-toggle-flash items-center justify-center rounded-full bg-ink/60 text-paper"
        onAnimationEnd={onDone}
      >
        <PlayPauseIcon showPauseIcon={isPaused} className="size-14" />
      </div>
    </div>
  );
}

interface CardLayerProps {
  content: ReactNode;
  controls: ReactNode;
  isLeaving?: boolean;
  layerRef?: React.Ref<HTMLDivElement>;
}

/**
 * A card with its own controls, so the reveal swaps both together. Without
 * `will-change`, which makes elements flash when their entrance animation ends.
 */
function CardLayer({ content, controls, isLeaving, layerRef }: CardLayerProps) {
  return (
    <div ref={layerRef} inert={isLeaving} className="absolute inset-0 isolate">
      {content}
      {controls}
    </div>
  );
}

export default function Story({
  cards,
  title,
  renderSummary,
  onClose,
}: StoryProps) {
  const intl = useIntl();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isPhoneLandscape = useIsPhoneLandscape();

  const shouldAutoAdvance = !prefersReducedMotion;

  const [navigation, setNavigation] = useState<Navigation>({
    index: 0,
    previous: null,
  });
  const [isHoldPaused, setIsHoldPaused] = useState(false);
  const [isTogglePaused, setIsTogglePaused] = useState(false);

  const { index, previous } = navigation;
  const isPaused = isHoldPaused || isTogglePaused || isPhoneLandscape;

  const [toggleFlash, setToggleFlash] = useState<ToggleFlashState | null>(null);

  const surfaceRef = useRef<HTMLDivElement>(null);
  const topLayerRef = useRef<HTMLDivElement>(null);
  const tintRef = useRef<HTMLDivElement>(null);

  const card = cards[index];
  const canPause = shouldAutoAdvance && !card.isSummary;
  // The summary gets no progress segment.
  const storyCards = cards.filter((entry) => !entry.isSummary);

  // Takes the target from the latest index, so events in one task each count.
  const goTo = useCallback(
    (getTarget: (current: number) => number, origin?: Point) => {
      setIsTogglePaused(false);
      setNavigation((current) => {
        const next = Math.min(
          cards.length - 1,
          Math.max(0, getTarget(current.index)),
        );
        if (next === current.index) {
          return current;
        }

        return {
          index: next,
          previous: {
            index: current.index,
            origin,
            isBack: next < current.index,
            isChapterChange:
              cards[next].chapter !== cards[current.index].chapter,
          },
        };
      });
    },
    [cards],
  );

  const goNext = useCallback(
    (origin?: Point) => goTo((current) => current + 1, origin),
    [goTo],
  );

  const goBack = useCallback(
    (origin?: Point) => goTo((current) => current - 1, origin),
    [goTo],
  );

  const replay = useCallback(() => goTo(() => 0), [goTo]);

  const endReveal = useCallback(
    () => setNavigation((current) => ({ ...current, previous: null })),
    [],
  );

  useCardReveal(topLayerRef, tintRef, surfaceRef, previous, endReveal);

  const togglePause = useCallback(() => {
    if (!canPause) {
      return;
    }

    const shouldPause = !isTogglePaused;
    setIsTogglePaused(shouldPause);
    setToggleFlash((current) => ({
      key: (current?.key ?? 0) + 1,
      isPaused: shouldPause,
    }));
  }, [canPause, isTogglePaused]);

  const playback = useMemo(
    () => ({
      pause: () => {
        if (canPause) {
          setIsTogglePaused(true);
        }
      },
    }),
    [canPause],
  );

  // Hidden tabs would otherwise keep the story running unseen.
  useEventListener(document, "visibilitychange", () => {
    if (document.hidden) {
      playback.pause();
    }
  });

  useEventListener(window, "keydown", (event) => {
    if (event.key === "ArrowRight") {
      goNext();
    } else if (event.key === "ArrowLeft") {
      goBack();
    } else if (event.key === " " || event.code === "Space") {
      if ((event.target as HTMLElement | null)?.closest?.("button")) {
        return;
      }

      event.preventDefault();
      if (!event.repeat) {
        togglePause();
      }
    }
  });

  const gestureHandlers = useStoryGestures(surfaceRef, {
    onNext: goNext,
    onBack: goBack,
    onHoldPauseChange: setIsHoldPaused,
  });

  const renderContent = (position: number) => {
    const target = cards[position];
    return target.isSummary ? renderSummary({ replay }) : target.content;
  };

  const renderControls = (position: number, isCurrent: boolean) => {
    const target = cards[position];

    return (
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-3 px-4 pt-3">
        {!target.isSummary && (
          // The bar's fill animation times each card, so pausing it pauses the story.
          // The leaving card's bar is frozen, so it can't advance the story again.
          <ProgressBar
            cards={storyCards}
            index={position}
            isPaused={isPaused || !isCurrent}
            isAnimated={shouldAutoAdvance}
            onComplete={isCurrent ? goNext : undefined}
          />
        )}
        <div className="flex h-8 items-center justify-end text-ink">
          <div className="pointer-events-auto flex items-center">
            {shouldAutoAdvance && !target.isSummary && (
              <button
                type="button"
                onClick={togglePause}
                aria-label={intl.formatMessage(
                  isPaused ? MESSAGES.play : MESSAGES.pause,
                )}
                data-testid="play-pause"
                className="flex size-8 items-center justify-center rounded-full hover:bg-ink/10"
              >
                <PlayPauseIcon showPauseIcon={!isPaused} className="size-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={intl.formatMessage(MESSAGES.close)}
              className="flex size-8 items-center justify-center rounded-full hover:bg-ink/10"
            >
              <X className="size-4" strokeWidth={4} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <PhoneFrame
      ref={surfaceRef}
      data-testid="story-surface"
      role="region"
      aria-label={title}
      className="touch-none select-none transform-gpu"
      {...gestureHandlers}
      onContextMenu={(event) => event.preventDefault()}
      left={
        <NavButton
          icon={ArrowLeft}
          label={intl.formatMessage(MESSAGES.previous)}
          disabled={index === 0}
          onClick={() => goBack()}
        />
      }
      right={
        <NavButton
          icon={ArrowRight}
          label={intl.formatMessage(MESSAGES.next)}
          disabled={index === cards.length - 1}
          onClick={() => goNext()}
        />
      }
      footer={
        <p className="hidden text-chip/relaxed font-semibold text-paper opacity-85 desktop:block">
          {card.isSummary ? (
            <FormattedMessage
              id="StoryView.Story.desktopHintSummary"
              defaultMessage="← → keys or click"
            />
          ) : (
            <FormattedMessage
              id="StoryView.Story.desktopHint"
              defaultMessage="← → keys or click · Space to pause"
            />
          )}
        </p>
      }
    >
      {/* Keyed by card, so the outgoing card doesn't remount and replay its entrance. */}
      <StoryPlaybackContext value={playback}>
        {previous && (
          <CardLayer
            key={`card-${previous.index}`}
            content={renderContent(previous.index)}
            controls={renderControls(previous.index, false)}
            isLeaving
          />
        )}
        {previous && !prefersReducedMotion && (
          <div
            key="reveal-tint"
            ref={tintRef}
            aria-hidden="true"
            className="absolute inset-0"
          >
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: `color-mix(in oklab, var(--color-${card.chapter}) 70%, var(--color-paper))`,
              }}
            />
          </div>
        )}
        <CardLayer
          key={`card-${index}`}
          content={renderContent(index)}
          controls={renderControls(index, true)}
          layerRef={topLayerRef}
        />
      </StoryPlaybackContext>
      {toggleFlash && (
        <ToggleFlash
          key={toggleFlash.key}
          isPaused={toggleFlash.isPaused}
          onDone={() => setToggleFlash(null)}
        />
      )}
    </PhoneFrame>
  );
}
