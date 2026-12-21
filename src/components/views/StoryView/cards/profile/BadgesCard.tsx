import { clsx } from "clsx";
import { useState } from "react";
import { FormattedMessage, defineMessages, useIntl } from "react-intl";

import BadgeStamp from "@/components/common/Badge/BadgeStamp";
import CardShell from "@/components/views/StoryView/components/card/CardShell";
import CardTitle from "@/components/views/StoryView/components/card/CardTitle";
import Kicker from "@/components/views/StoryView/components/card/Kicker";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import { useStoryPlayback } from "@/components/views/StoryView/contexts/StoryPlayback";
import { NO_STORY_TAP_ATTRIBUTE } from "@/components/views/StoryView/hooks/useStoryGestures";
import {
  BADGE_CHAPTER,
  getAvailableBadges,
  getAwardedBadges,
} from "@/components/views/StoryView/utils/badges";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { BadgeConditions, BadgeNames } from "@/translations/messages/Badges";
import type { BadgeId } from "@/types/badges";
import { CHAPTER_BG, Chapter } from "@/types/chapters";

const MESSAGES = defineMessages<{
  earned: Record<string, never>;
  notEarned: Record<string, never>;
  headline: { earned: number; total: number };
}>({
  earned: {
    id: "StoryView.BadgesCard.earned",
    defaultMessage: "Earned",
  },
  notEarned: {
    id: "StoryView.BadgesCard.notEarned",
    defaultMessage: "Not earned",
  },
  headline: {
    id: "StoryView.BadgesCard.headline",
    defaultMessage: "You earned {earned} of {total} badges",
  },
});

export default function BadgesCard() {
  const intl = useIntl();
  const { stats } = useStory();
  const { pause } = useStoryPlayback();

  const awarded = getAwardedBadges(stats);
  const badges = getAvailableBadges(stats.isOwner);
  const earned = badges.filter((badge) => awarded.has(badge)).length;

  const [selected, setSelected] = useState<BadgeId>(
    () => badges.find((badge) => awarded.has(badge)) ?? badges[0],
  );

  const status = {
    earned: intl.formatMessage(MESSAGES.earned),
    notEarned: intl.formatMessage(MESSAGES.notEarned),
  };
  const isSelectedEarned = awarded.has(selected);

  const handleBadgeClick = (badge: BadgeId) => {
    setSelected(badge);
    pause();
  };

  const headline = intl.formatMessage(MESSAGES.headline, {
    earned,
    total: badges.length,
  });

  return (
    <CardShell chapter={Chapter.Profile}>
      <Kicker>
        <FormattedMessage
          id="StoryView.BadgesCard.kicker"
          defaultMessage="Badges"
        />
      </Kicker>
      <CardTitle text={headline} />
      {/* Ink panel: the chapter colors need a dark background for contrast. */}
      <div
        className="flex min-h-0 flex-1 animate-grow-in flex-col gap-3 rounded-panel bg-ink p-3 text-paper"
        {...{ [NO_STORY_TAP_ATTRIBUTE]: "" }}
        style={getStaggerStyle(1)}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <ul className="grid auto-rows-fr grid-cols-4 gap-x-1 gap-y-3">
            {badges.map((badge) => (
              <li key={badge}>
                <button
                  type="button"
                  onClick={() => handleBadgeClick(badge)}
                  aria-pressed={badge === selected}
                  className={clsx(
                    "flex size-full items-start justify-center rounded-tile px-1 py-2",
                    badge === selected && "bg-paper/12",
                  )}
                >
                  <BadgeStamp
                    badge={badge}
                    colorClassName={CHAPTER_BG[BADGE_CHAPTER[badge]]}
                    isMuted={!awarded.has(badge)}
                  />
                  {/* Completes the button's name, e.g. "Duelist, not earned". */}
                  <span className="sr-only">
                    {`, ${awarded.has(badge) ? status.earned : status.notEarned}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <p className="flex-none text-center text-detail/none font-bold text-paper/50">
          <FormattedMessage
            id="StoryView.BadgesCard.hint"
            defaultMessage="Tap a badge for details"
          />
        </p>
        <div
          className="flex-none rounded-row bg-paper/10 px-4 py-3"
          aria-live="polite"
          data-testid="badge-detail"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            <span className="font-display text-display-2xs/none font-extrabold uppercase">
              <FormattedMessage {...BadgeNames[selected]} />
            </span>
            <span
              className={clsx(
                "flex-none rounded-pill px-2 py-1 text-micro/none font-extrabold tracking-caps uppercase",
                isSelectedEarned
                  ? "bg-profile text-ink"
                  : "bg-paper/15 text-paper/80",
              )}
              data-testid="badge-status"
            >
              {isSelectedEarned ? status.earned : status.notEarned}
            </span>
          </div>
          {/* At least two lines, so the box rarely changes height between badges. */}
          <p className="mt-2 min-h-[2lh] text-note font-bold">
            <FormattedMessage {...BadgeConditions[selected]} />
          </p>
        </div>
      </div>
    </CardShell>
  );
}
