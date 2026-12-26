import type { InAndOut } from "@/stats/collection/inAndOut";
import { CoverVariant } from "@/types/cover";

const MAX_LARGE_COVERS = 6;

/** Few games get large tiles, for which the thumbnails would be blurry. */
export function getFlowCoverVariant(flow: InAndOut): CoverVariant {
  return Math.max(flow.acquired.total, flow.departed.total) <= MAX_LARGE_COVERS
    ? CoverVariant.Image
    : CoverVariant.Thumb;
}
