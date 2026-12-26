import { Download, RotateCcw, Share2 } from "lucide-react";
import { useRef, useState } from "react";
import { FormattedMessage, defineMessage, useIntl } from "react-intl";

import SummaryCard from "@/components/views/StoryView/cards/summary/SummaryCard";
import type { SummaryControls } from "@/components/views/StoryView/components/Story";
import { useStory } from "@/components/views/StoryView/contexts/StoryContext";
import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { useFittingScale } from "@/hooks/useFittingScale";
import { useHasMouse } from "@/hooks/useHasMouse";
import { useTimeout } from "@/hooks/useTimeout";
import { downloadImage, renderImage, shareImage } from "@/utils/shareImage";

// Rendering blocks the main thread, so let the card appear and settle first.
const IMAGE_RENDER_DELAY_MS = 800;
/** Instagram story format: 9:16, rendered at 1080 × 1920 px. */
const IMAGE_WIDTH = 405;
const IMAGE_HEIGHT = 720;
const IMAGE_SCALE = 1080 / IMAGE_WIDTH;

const SHARE_TITLE_MESSAGE = defineMessage<{ year: number }>({
  id: "StoryView.SummaryCard.shareTitle",
  defaultMessage: "BG Wrapped {year}",
});

interface SummaryProps {
  controls: SummaryControls;
}

export default function Summary({ controls }: SummaryProps) {
  const intl = useIntl();
  const { stats } = useStory();

  const { replay } = controls;

  const areaRef = useRef<HTMLDivElement>(null);
  const scale = useFittingScale(areaRef, IMAGE_WIDTH, IMAGE_HEIGHT);
  const imageRef = useRef<HTMLElement>(null);
  // Pre-rendered: browsers only open the share sheet right in the click.
  const renderedRef = useRef<Promise<Blob> | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  // Mouse devices: their share sheets rarely offer social apps, so save instead.
  const hasMouse = useHasMouse();

  useTimeout(() => {
    const element = imageRef.current;
    if (!element) {
      return;
    }

    const image = document.fonts.ready.then(() =>
      renderImage(element, IMAGE_SCALE),
    );
    // A failed render is retried on click.
    image.catch(() => {
      if (renderedRef.current === image) {
        renderedRef.current = null;
      }
    });
    renderedRef.current = image;
  }, IMAGE_RENDER_DELAY_MS);

  const share = async () => {
    const element = imageRef.current;
    if (!element || isSharing) {
      return;
    }

    setIsSharing(true);
    try {
      renderedRef.current ??= renderImage(element, IMAGE_SCALE);
      const image = await renderedRef.current;
      const fileName = `bg-wrapped-${stats.year}.png`;
      if (hasMouse) {
        downloadImage(image, fileName);
        return;
      }

      await shareImage(
        image,
        fileName,
        intl.formatMessage(SHARE_TITLE_MESSAGE, { year: stats.year }),
      );
    } catch {
      renderedRef.current = null;
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="@container absolute inset-0 flex flex-col gap-4 bg-paper px-4 pt-14 pb-6 text-ink">
      <div
        aria-hidden="true"
        inert
        className="pointer-events-none fixed top-0 left-[-10000px]"
      >
        <div style={{ width: IMAGE_WIDTH, height: IMAGE_HEIGHT }}>
          <SummaryCard contentRef={imageRef} />
        </div>
      </div>
      {/* Level with the close button: the summary has no progress bar. */}
      <span
        className="kicker absolute top-3 right-22 left-4 flex h-8 animate-lift-in items-center"
        style={getStaggerStyle(0)}
      >
        <span className="truncate">
          <FormattedMessage
            id="StoryView.SummaryCard.kicker"
            defaultMessage="Your {year} in games"
            values={{ year: stats.year }}
          />
        </span>
      </span>
      <div
        ref={areaRef}
        className="flex min-h-0 flex-1 items-center justify-center"
      >
        <div
          className="animate-lift-in overflow-hidden rounded-row"
          style={{
            width: IMAGE_WIDTH * scale,
            height: IMAGE_HEIGHT * scale,
            ...getStaggerStyle(1),
          }}
        >
          <div
            className="origin-top-left"
            style={{
              width: IMAGE_WIDTH,
              height: IMAGE_HEIGHT,
              transform: `scale(${scale})`,
            }}
          >
            <SummaryCard />
          </div>
        </div>
      </div>
      <div
        className="flex flex-none animate-lift-in gap-3"
        style={getStaggerStyle(1)}
      >
        <button
          type="button"
          onClick={share}
          disabled={isSharing}
          className="btn flex min-w-0 flex-1 items-center gap-2 bg-games p-4 text-left font-display text-display-2xs font-extrabold text-ink uppercase"
        >
          {hasMouse ? (
            <Download className="size-6 flex-none" strokeWidth={2.75} />
          ) : (
            <Share2
              className="size-6 flex-none"
              strokeWidth={2.75}
              fill="currentColor"
            />
          )}
          {hasMouse ? (
            <FormattedMessage
              id="StoryView.SummaryCard.save"
              defaultMessage="Save"
            />
          ) : (
            <FormattedMessage
              id="StoryView.SummaryCard.share"
              defaultMessage="Share"
            />
          )}
        </button>
        <button
          type="button"
          onClick={replay}
          className="btn flex min-w-0 flex-1 items-center gap-2 bg-plays p-4 text-left font-display text-display-2xs font-extrabold text-ink uppercase"
        >
          <RotateCcw className="size-6 flex-none" strokeWidth={2.75} />
          <FormattedMessage
            id="StoryView.SummaryCard.replay"
            defaultMessage="Replay"
          />
        </button>
      </div>
    </div>
  );
}
