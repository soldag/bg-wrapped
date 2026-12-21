import { clsx } from "clsx";
import type { CSSProperties } from "react";
import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import CardShell from "@/components/views/StoryView/components/card/CardShell";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import {
  ChapterNames,
  ChapterTaglines,
} from "@/translations/messages/Chapters";
import {
  CHAPTER_BG,
  CHAPTER_ORDER,
  CHAPTER_TEXT,
  type Chapter,
} from "@/types/chapters";

const padTwoDigits = (value: number) => String(value).padStart(2, "0");

/** Widest uppercase glyphs of the condensed display font, in em. */
const TITLE_EM_PER_CHAR = 0.6;
const TITLE_MAX_PX = 120;

const CHAPTERS_MESSAGE = defineMessage({
  id: "StoryView.ChapterIntroCard.chapters",
  defaultMessage: "Chapters",
});

/** Fits the longest chapter name on one line, so every intro has the same size. */
function getTitleStyle(longest: number): CSSProperties {
  const chars = Math.max(longest, 1);
  return {
    fontSize: `min(${TITLE_MAX_PX}px, calc((100cqw - 40px) / ${(chars * TITLE_EM_PER_CHAR).toFixed(2)}))`,
  };
}

interface ChapterIntroCardProps {
  chapter: Chapter;
  chapters: readonly Chapter[];
}

export default function ChapterIntroCard({
  chapter,
  chapters,
}: ChapterIntroCardProps) {
  const intl = useIntl();

  const current = chapters.indexOf(chapter);
  const name = intl.formatMessage(ChapterNames[chapter]);
  const longest = Math.max(
    ...CHAPTER_ORDER.map(
      (other) => [...intl.formatMessage(ChapterNames[other])].length,
    ),
  );

  return (
    // Ink bottom edge: a chapter color would bleed through at the rounded corners.
    <CardShell
      chapter={chapter}
      style={{
        backgroundColor: "var(--color-ink)",
        backgroundImage: `linear-gradient(to bottom, var(--color-${chapter}) calc(100% - 32px), transparent calc(100% - 32px))`,
      }}
    >
      {/* The sheet takes at least 38.2% (golden ratio); 101px = the card's top + bottom padding. */}
      <div className="flex min-h-0 flex-1 items-end pb-3">
        <span
          className="flex animate-lift-in items-baseline gap-2 font-display font-extrabold tracking-number"
          style={getStaggerStyle(1)}
        >
          <span className="text-fluid-3xl">{padTwoDigits(current + 1)}</span>
          <span className="text-display-xs/none opacity-60">
            / {padTwoDigits(chapters.length)}
          </span>
        </span>
      </div>
      <div
        className="-mx-4 -mb-5 flex min-h-[calc((100%+101px)*0.382)] flex-none animate-sheet-in flex-col rounded-t-sheet bg-ink px-5 pt-9 pb-6 text-paper"
        style={getStaggerStyle(0)}
      >
        <div className="flex flex-1 flex-col gap-4">
          <h2
            className={clsx(
              "animate-lift-in font-display leading-number font-extrabold tracking-display whitespace-nowrap uppercase",
              CHAPTER_TEXT[chapter],
            )}
            style={{ ...getTitleStyle(longest), ...getStaggerStyle(2) }}
          >
            {name}
          </h2>
          <p
            className="animate-lift-in text-tagline font-bold text-pretty"
            style={getStaggerStyle(3)}
          >
            <FormattedMessage {...ChapterTaglines[chapter]} />
          </p>
        </div>
        <ol
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${chapters.length}, minmax(0, 1fr))`,
          }}
          aria-label={intl.formatMessage(CHAPTERS_MESSAGE)}
        >
          {chapters.map((other, index) => (
            <li
              key={other}
              aria-current={other === chapter ? "step" : undefined}
              aria-label={intl.formatMessage(ChapterNames[other])}
              className={clsx(
                "flex h-9 animate-grow-in items-center justify-center rounded-cell border-[2.5px] font-display text-chip/none font-extrabold",
                index < current && [
                  "border-transparent text-ink",
                  CHAPTER_BG[other],
                ],
                index === current && "border-paper bg-paper text-ink",
                index > current && "border-paper/30 text-paper/60",
              )}
              style={getStaggerStyle(4 + index)}
            >
              {padTwoDigits(index + 1)}
            </li>
          ))}
        </ol>
      </div>
    </CardShell>
  );
}
