import { clsx } from "clsx";
import { type ReactNode, useRef } from "react";
import { FormattedMessage } from "react-intl";

import CardFooter from "@/components/views/StoryView/components/card/CardFooter";
import CardHeader from "@/components/views/StoryView/components/card/CardHeader";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import FactBox from "@/components/views/StoryView/components/card/FactBox";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import PaperPanel from "@/components/views/StoryView/components/card/PaperPanel";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { useFitText } from "@/hooks/useFitText";
import type { BadgeId } from "@/types/badges";
import type { Chapter } from "@/types/chapters";

const MIN_NAME_SIZE = 28;

interface FeaturedPersonLayoutProps {
  chapter: Chapter;
  kicker: ReactNode;
  headline: string;
  name: string;
  fact?: string;
  factLabel?: ReactNode;
  note?: ReactNode;
  panel?: ReactNode;
  badge?: BadgeId;
}

export default function FeaturedPersonLayout({
  chapter,
  kicker,
  headline,
  name,
  fact,
  factLabel,
  note,
  panel,
  badge,
}: FeaturedPersonLayoutProps) {
  const nameRef = useRef<HTMLSpanElement>(null);
  const nameSize = useFitText(nameRef, name, {
    min: MIN_NAME_SIZE,
    max: 56,
    maxLines: 2,
  });

  return (
    <CardShell chapter={chapter}>
      <Kicker>{kicker}</Kicker>
      <CardHeader chapter={chapter} badge={badge} title={headline} />
      <div className="flex min-h-0 flex-1 items-center justify-center px-1 py-2">
        <div
          className="flex w-[84%] -rotate-2 animate-grow-in flex-col overflow-hidden rounded-row border-[2.5px] border-ink bg-paper shadow-[4px_4px_0_var(--color-ink)]"
          style={getStaggerStyle(1)}
          data-testid="name-tag"
        >
          <div className="bg-ink px-4 py-2 font-display text-lead/none font-extrabold text-paper uppercase">
            <FormattedMessage
              id="StoryView.FeaturedPersonLayout.hello"
              defaultMessage="Hello, I'm"
            />
          </div>
          <div className="flex min-h-24 items-center px-4 pt-4 pb-4">
            <span
              ref={nameRef}
              className={clsx(
                "w-full font-display leading-display font-extrabold tracking-display wrap-anywhere uppercase",
                // Any larger size fits, and clamping would cut off accents and tails.
                nameSize === MIN_NAME_SIZE && "accent-room line-clamp-2",
              )}
              style={{ fontSize: nameSize }}
            >
              {name}
            </span>
          </div>
          <div className="h-2 border-t-[2.5px] border-ink bg-profile" />
        </div>
      </div>
      <CardFooter note={note} noteAnimationOrder={2}>
        {fact && (
          <FactBox
            chapter={chapter}
            fact={fact}
            label={factLabel}
            animationOrder={3}
          />
        )}
        {panel && <PaperPanel animationOrder={3}>{panel}</PaperPanel>}
      </CardFooter>
    </CardShell>
  );
}
