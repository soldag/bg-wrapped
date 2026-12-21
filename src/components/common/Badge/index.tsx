import { clsx } from "clsx";
import { FormattedMessage } from "react-intl";

import BadgeIcon from "@/components/common/Badge/BadgeIcon";
import Starburst from "@/components/common/Badge/Starburst";
import { BadgeNames } from "@/translations/messages/Badges";
import type { BadgeId } from "@/types/badges";

interface BadgeProps {
  badge: BadgeId;
  /** Adds a lock, so the state doesn't hinge on color alone. */
  iconClassName: string;
}

export default function Badge({ badge, iconClassName }: BadgeProps) {
  return (
    <span className="flex max-w-full items-center gap-3">
      <span className="relative size-17 flex-none">
        <Starburst className="smooth-edges rotate-[8deg] bg-ink" />
        <BadgeIcon
          badge={badge}
          className={clsx("absolute inset-0 m-auto size-8", iconClassName)}
        />
      </span>
      <span className="smooth-edges min-w-0 -rotate-3 rounded-pill border-[2.5px] border-ink bg-paper px-4 py-2 font-display text-tagline/none font-extrabold text-ink uppercase">
        <FormattedMessage {...BadgeNames[badge]} />
      </span>
    </span>
  );
}
