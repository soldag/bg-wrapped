import { useMemo } from "react";
import { defineMessage, useIntl } from "react-intl";

import { buildCardSequence } from "@/components/views/StoryView/cards/catalog";
import Summary from "@/components/views/StoryView/cards/summary/Summary";
import Story from "@/components/views/StoryView/components/Story";
import { StoryContext } from "@/components/views/StoryView/contexts/StoryContext";
import type { Dataset } from "@/data/model";
import type { YearStats } from "@/stats/computeYearStats";
import type { Locale } from "@/types/i18n";
import { getPossessiveForm } from "@/utils/i18n";
import { invariant } from "@/utils/invariant";

const TITLE_MESSAGE = defineMessage<{ possessive: string; year: number }>({
  id: "StoryView.title",
  defaultMessage: "{possessive} {year}",
});

interface StoryViewProps {
  dataset: Dataset;
  stats: YearStats;
  onClose: () => void;
}

export default function StoryView({ dataset, stats, onClose }: StoryViewProps) {
  const intl = useIntl();

  const subject = dataset.players.get(stats.subjectId);
  invariant(subject, "Unknown subject player");
  const subjectPossessive = getPossessiveForm(
    subject.name,
    intl.locale as Locale,
  );

  const context = useMemo(
    () => ({ dataset, stats, subject, subjectPossessive }),
    [dataset, stats, subject, subjectPossessive],
  );
  const cards = useMemo(() => buildCardSequence(stats), [stats]);

  const title = intl.formatMessage(TITLE_MESSAGE, {
    possessive: subjectPossessive,
    year: stats.year,
  });

  return (
    <StoryContext value={context}>
      <Story
        cards={cards}
        title={title}
        renderSummary={(controls) => <Summary controls={controls} />}
        onClose={onClose}
      />
    </StoryContext>
  );
}
