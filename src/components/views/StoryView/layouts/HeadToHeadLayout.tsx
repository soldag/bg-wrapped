import { clsx } from "clsx";
import { type ReactNode, useRef } from "react";
import { FormattedMessage } from "react-intl";

import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardHeader from "@/components/views/StoryView/components/card/CardHeader";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import CenteredFigure from "@/components/views/StoryView/components/card/CenteredFigure";
import DisplayNumber from "@/components/views/StoryView/components/card/DisplayNumber";
import Headline from "@/components/views/StoryView/components/card/Headline";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import PaperPanel from "@/components/views/StoryView/components/card/PaperPanel";
import Subtitle from "@/components/views/StoryView/components/card/Subtitle";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { useFittingCount } from "@/hooks/useFittingCount";
import { useFormat } from "@/hooks/useFormat";
import { CHAPTER_BG, type Chapter } from "@/types/chapters";

interface RecordTag {
  label: ReactNode;
  className: string;
}

export interface RecordRow {
  key: string | number;
  name: ReactNode;
  winRate: number;
  tag?: RecordTag;
  isHighlighted?: boolean;
}

export interface RecordGroup {
  key: string;
  label: ReactNode;
  rows: RecordRow[];
}

interface BaseProps {
  chapter: Chapter;
  kicker: ReactNode;
  note?: ReactNode;
}

/** Several labeled groups of records under a title, each with as many rows as fit the card's height. */
interface GroupedProps extends BaseProps {
  title: string;
  groups: RecordGroup[];
  figure?: never;
  headline?: never;
  rows?: never;
}

/** One list of records under a big figure. */
interface FigureProps extends BaseProps {
  title?: never;
  groups?: never;
  figure: string;
  headline: string;
  subtitle?: ReactNode;
  rows: RecordRow[];
}

type HeadToHeadLayoutProps = GroupedProps | FigureProps;

interface WinRateProps {
  chapter: Chapter;
  row: RecordRow;
}

function WinRate({ chapter, row }: WinRateProps) {
  const { formatPercent } = useFormat();

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2">
        <span className="truncate text-lead/snug font-extrabold">
          {row.name}
        </span>
        <span className="font-display text-lead/snug font-extrabold whitespace-nowrap tabular-nums">
          <FormattedMessage
            id="StoryView.HeadToHeadLayout.winRate"
            defaultMessage="{share} wins"
            values={{ share: formatPercent(row.winRate) }}
          />
        </span>
      </div>
      <div
        className={clsx(
          "h-3 overflow-hidden rounded-chip",
          row.isHighlighted ? "bg-paper/15" : "bg-ink/8",
        )}
      >
        <div
          className={clsx("h-full rounded-chip", CHAPTER_BG[chapter])}
          style={{ width: `${row.winRate * 100}%` }}
        />
      </div>
    </div>
  );
}

interface RecordRowViewProps {
  chapter: Chapter;
  row: RecordRow;
  index: number;
}

function RecordRowView({ chapter, row, index }: RecordRowViewProps) {
  const tone = row.isHighlighted
    ? "bg-ink text-paper border-paper"
    : "bg-paper text-ink border-ink";

  return (
    <div
      className={clsx("relative animate-grow-in rounded-row px-4 py-2", tone)}
      style={getStaggerStyle(2 + index)}
    >
      <WinRate chapter={chapter} row={row} />
      {row.tag && (
        <span
          className={clsx(
            "absolute -top-4 left-12 rotate-[5deg] rounded-pill border-2 border-ink px-2 py-1 text-caption/none font-extrabold tracking-kicker text-ink uppercase",
            row.tag.className,
          )}
        >
          {row.tag.label}
        </span>
      )}
    </div>
  );
}

export default function HeadToHeadLayout(props: HeadToHeadLayoutProps) {
  const { chapter, kicker, note } = props;

  const groupsRef = useRef<HTMLDivElement>(null);
  const shownCount = useFittingCount(
    groupsRef,
    Math.max(0, ...(props.groups ?? []).map((group) => group.rows.length)),
  );

  if (props.title === undefined) {
    return (
      <CardShell chapter={chapter}>
        <Kicker>{kicker}</Kicker>
        <CenteredFigure chapter={chapter}>
          <DisplayNumber text={props.figure} />
          <Headline text={props.headline} className="mt-4" />
          {props.subtitle && <Subtitle>{props.subtitle}</Subtitle>}
        </CenteredFigure>
        <CardFooter note={note} noteAnimationOrder={2}>
          {props.rows.length > 0 && (
            <PaperPanel className="flex flex-col gap-4" animationOrder={3}>
              {props.rows.map((row) => (
                <WinRate key={row.key} chapter={chapter} row={row} />
              ))}
            </PaperPanel>
          )}
        </CardFooter>
      </CardShell>
    );
  }

  let index = 0;

  return (
    <CardShell chapter={chapter} ref={groupsRef}>
      <Kicker>{kicker}</Kicker>
      <CardHeader chapter={chapter} title={props.title} />
      {props.groups.map((group, groupIndex) => (
        <section
          key={group.key}
          className={clsx("flex flex-col gap-6", groupIndex > 0 && "mt-6")}
        >
          {/* Together with the group's first row. */}
          <h3
            className="animate-lift-in px-1 pt-1 text-lead font-bold"
            style={getStaggerStyle(2 + index)}
          >
            {group.label}
          </h3>
          <div className="flex flex-col gap-3">
            {group.rows.slice(0, shownCount).map((row) => (
              <RecordRowView
                key={row.key}
                chapter={chapter}
                row={row}
                index={index++}
              />
            ))}
          </div>
        </section>
      ))}
      <div className="flex-1" />
      <CardFooter note={note} noteAnimationOrder={2 + index} />
    </CardShell>
  );
}
