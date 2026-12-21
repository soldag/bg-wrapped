import type { StoryCard } from "@/components/views/StoryView/cards/catalog";
import { CHAPTER_ORDER } from "@/types/chapters";

interface ProgressBarProps {
  cards: StoryCard[];
  index: number;
  isPaused: boolean;
  isAnimated: boolean;
  /** Fires when the current card's segment is full, so the story can advance. */
  onComplete?: () => void;
}

interface SegmentProps {
  /** Share of the segment that is already filled, from 0 to 1. */
  fill: number;
  /** Share after `fill` that grows over the current card's duration; 0 for none. */
  growth: number;
  durationMs: number;
  isPaused: boolean;
  isCurrent?: boolean;
  onGrowthEnd?: () => void;
}

function Segment({
  fill,
  growth,
  durationMs,
  isPaused,
  isCurrent,
  onGrowthEnd,
}: SegmentProps) {
  return (
    <span
      data-current={isCurrent || undefined}
      className="relative block h-1 min-w-0 flex-1 overflow-hidden rounded-segment bg-ink/22"
    >
      {fill > 0 && (
        <span
          className="absolute inset-y-0 left-0 block bg-ink"
          style={{ width: `${fill * 100}%` }}
        />
      )}
      {growth > 0 && (
        <span
          className="absolute inset-y-0 block origin-left animate-progress-fill bg-ink"
          style={{
            left: `${fill * 100}%`,
            width: `${growth * 100}%`,
            animationDuration: `${durationMs}ms`,
            animationPlayState: isPaused ? "paused" : "running",
          }}
          onAnimationEnd={() => onGrowthEnd?.()}
        />
      )}
    </span>
  );
}

/** Top row: one segment per chapter; bottom row: one per card of the current chapter. */
export default function ProgressBar({
  cards,
  index,
  isPaused,
  isAnimated,
  onComplete,
}: ProgressBarProps) {
  const currentCard = cards[index];
  const isGrowing = isAnimated && currentCard.durationMs > 0;
  const chapters = CHAPTER_ORDER.filter((chapter) =>
    cards.some((card) => card.chapter === chapter),
  );
  const currentChapterIndex = chapters.indexOf(currentCard.chapter);
  const chapterCards = cards.filter(
    (card) => card.chapter === currentCard.chapter,
  );
  const positionInChapter = chapterCards.indexOf(currentCard);
  const cardShare = 1 / chapterCards.length;
  const currentChapterFill =
    (isGrowing ? positionInChapter : positionInChapter + 1) * cardShare;

  return (
    <div className="flex w-full flex-col gap-2" aria-hidden="true">
      <div className="flex w-full gap-1" data-testid="chapter-bar">
        {chapters.map((chapter, chapterIndex) => {
          const isCurrent = chapterIndex === currentChapterIndex;

          return (
            <Segment
              // Remount per card so the growing fill restarts its animation.
              key={isCurrent ? `${chapter}-${index}` : chapter}
              isCurrent={isCurrent}
              fill={
                isCurrent
                  ? currentChapterFill
                  : Number(chapterIndex < currentChapterIndex)
              }
              growth={isCurrent && isGrowing ? cardShare : 0}
              durationMs={currentCard.durationMs}
              isPaused={isPaused}
            />
          );
        })}
      </div>
      <div className="flex w-full gap-1" data-testid="progress-bar">
        {chapterCards.map((card, position) => (
          <Segment
            key={card.id}
            fill={Number(
              position < positionInChapter ||
                (position === positionInChapter && !isGrowing),
            )}
            growth={Number(position === positionInChapter && isGrowing)}
            durationMs={currentCard.durationMs}
            isPaused={isPaused}
            onGrowthEnd={onComplete}
          />
        ))}
      </div>
    </div>
  );
}
