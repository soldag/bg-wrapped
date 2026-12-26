import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import CollectionFlowLayout from "@/components/views/StoryView/layouts/CollectionFlowLayout";
import { getFlowCoverVariant } from "@/components/views/StoryView/utils/flowCovers";
import type { InAndOut } from "@/stats/collection/inAndOut";
import { BadgeId } from "@/types/badges";
import { Chapter } from "@/types/chapters";

const TITLE_MESSAGE = defineMessage({
  id: "StoryView.InAndOutCard.title",
  defaultMessage: "How your shelf changed",
});

interface ShelfNoteProps {
  start: number;
  end: number;
}

function ShelfNote({ start, end }: ShelfNoteProps) {
  const values = { start, end };
  if (end < start) {
    return (
      <FormattedMessage
        id="StoryView.InAndOutCard.shelfShrank"
        defaultMessage={
          "Your shelf shrank from {start, number}\u00a0to {end, number}\u00a0games."
        }
        values={values}
      />
    );
  }

  if (end > start) {
    return (
      <FormattedMessage
        id="StoryView.InAndOutCard.shelfGrew"
        defaultMessage={
          "Your shelf grew from {start, number}\u00a0to {end, number}\u00a0games."
        }
        values={values}
      />
    );
  }

  return (
    <FormattedMessage
      id="StoryView.InAndOutCard.shelfSame"
      defaultMessage={"Your shelf still holds {end, number}\u00a0games."}
      values={values}
    />
  );
}

interface InAndOutCardProps {
  flow: InAndOut;
  hasMarieKondoBadge: boolean;
  hasShoppingSpreeBadge: boolean;
  hasClingyBadge: boolean;
  hasPennyPincherBadge: boolean;
}

export default function InAndOutCard({
  flow,
  hasMarieKondoBadge,
  hasShoppingSpreeBadge,
  hasClingyBadge,
  hasPennyPincherBadge,
}: InAndOutCardProps) {
  const intl = useIntl();
  const { getGame } = useStory();

  let badge: BadgeId | undefined;
  if (hasMarieKondoBadge) {
    badge = BadgeId.MarieKondo;
  } else if (hasShoppingSpreeBadge) {
    badge = BadgeId.ShoppingSpree;
  } else if (hasPennyPincherBadge) {
    badge = BadgeId.PennyPincher;
  } else if (hasClingyBadge) {
    badge = BadgeId.Clingy;
  }

  return (
    <CollectionFlowLayout
      chapter={Chapter.Collection}
      badge={badge}
      kicker={
        <FormattedMessage
          id="StoryView.InAndOutCard.kicker"
          defaultMessage="In and out"
        />
      }
      title={intl.formatMessage(TITLE_MESSAGE)}
      coverVariant={getFlowCoverVariant(flow)}
      inGames={flow.acquired.gameIds.map((id) => getGame(id))}
      outGames={flow.departed.gameIds.map((id) => getGame(id))}
      inLabel={
        <FormattedMessage
          id="StoryView.InAndOutCard.in"
          defaultMessage="Joined"
        />
      }
      outLabel={
        <FormattedMessage
          id="StoryView.InAndOutCard.out"
          defaultMessage="Left"
        />
      }
      note={
        <>
          {flow.departed.total === 0 && (
            <>
              <FormattedMessage
                id="StoryView.InAndOutCard.noneLeft"
                defaultMessage="Not a single game had to go."
              />{" "}
            </>
          )}
          {flow.acquired.total === 0 && (
            <>
              <FormattedMessage
                id="StoryView.InAndOutCard.noneJoined"
                defaultMessage="Not a single game joined."
              />{" "}
            </>
          )}
          <ShelfNote start={flow.collection.start} end={flow.collection.end} />
        </>
      }
    />
  );
}
