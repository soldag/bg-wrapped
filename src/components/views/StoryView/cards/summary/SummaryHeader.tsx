import { FormattedMessage } from "react-intl";

import { useStory } from "@/components/views/StoryView/contexts/StoryContext";

export default function SummaryHeader() {
  const { stats } = useStory();

  return (
    <div>
      <div className="text-caption/normal font-extrabold tracking-kicker uppercase">
        <FormattedMessage
          id="StoryView.SummaryCard.brand"
          defaultMessage="BG Wrapped"
        />
      </div>
      <div className="mt-2 font-display text-display-3xl font-extrabold tracking-number text-plays">
        {stats.year}
      </div>
    </div>
  );
}
