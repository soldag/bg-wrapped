import {
  Camera,
  Check,
  Clock,
  Compass,
  Crosshair,
  Frown,
  Hand,
  Hourglass,
  type LucideIcon,
  Monitor,
  Paperclip,
  PiggyBank,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
} from "lucide-react";

import { BadgeId } from "@/types/badges";

const BADGE_ICONS: Record<BadgeId, LucideIcon> = {
  [BadgeId.Comeback]: RotateCcw,
  [BadgeId.DiscoveryDuo]: Compass,
  [BadgeId.LateToTheParty]: Clock,
  [BadgeId.FinallyPlayed]: Check,
  [BadgeId.SoreLoser]: Frown,
  [BadgeId.ShoppingSpree]: ShoppingBag,
  [BadgeId.Clingy]: Paperclip,
  [BadgeId.PennyPincher]: PiggyBank,
  [BadgeId.MarieKondo]: Sparkles,
  [BadgeId.PointHunter]: Crosshair,
  [BadgeId.PointMillionaire]: Star,
  [BadgeId.PhotoFinish]: Camera,
  [BadgeId.PatienceAward]: Hourglass,
  [BadgeId.Freeloader]: Hand,
  [BadgeId.Duelist]: Swords,
  [BadgeId.DigitalNomad]: Monitor,
};

interface BadgeIconProps {
  badge: BadgeId;
  className?: string;
}

export default function BadgeIcon({ badge, className }: BadgeIconProps) {
  const Icon = BADGE_ICONS[badge];

  return <Icon className={className} strokeWidth={2.4} />;
}
