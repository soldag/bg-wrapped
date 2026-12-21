import { clsx } from "clsx";
import { Lock } from "lucide-react";
import { FormattedMessage } from "react-intl";

import BadgeIcon from "@/components/common/Badge/BadgeIcon";
import Starburst from "@/components/common/Badge/Starburst";
import { BadgeNames } from "@/translations/messages/Badges";
import type { BadgeId } from "@/types/badges";

const LOCK_NOTCH =
  "radial-gradient(circle at 40px 38px, transparent 12px, #000 12.5px)";

interface BadgeStampProps {
  badge: BadgeId;
  colorClassName: string;
  isMuted?: boolean;
}

export default function BadgeStamp({
  badge,
  colorClassName,
  isMuted = false,
}: BadgeStampProps) {
  return (
    <span
      className={clsx(
        "flex flex-col items-center gap-1 text-center",
        isMuted && "opacity-70",
      )}
    >
      <span className="relative size-12">
        <span
          className="absolute inset-0"
          style={isMuted ? { mask: LOCK_NOTCH, WebkitMask: LOCK_NOTCH } : {}}
        >
          <Starburst className={isMuted ? "bg-current/25" : colorClassName} />
          <BadgeIcon
            badge={badge}
            className={clsx(
              "absolute inset-0 m-auto size-6",
              isMuted ? "text-current" : "text-ink",
            )}
          />
        </span>
        {isMuted && (
          <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-current/25">
            <Lock className="size-3" strokeWidth={3} />
          </span>
        )}
      </span>
      <span className="text-micro font-bold">
        <FormattedMessage {...BadgeNames[badge]} />
      </span>
    </span>
  );
}
