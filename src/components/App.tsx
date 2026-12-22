import { useCallback, useState } from "react";
import { IntlProvider } from "react-intl";

import RotateOverlay from "@/components/common/RotateOverlay";
import ImportView from "@/components/views/ImportView";
import SelectionView from "@/components/views/SelectionView";
import StoryView from "@/components/views/StoryView";
import { buildCardSequence } from "@/components/views/StoryView/cards/catalog";
import { getImageUrls } from "@/components/views/StoryView/utils/images";
import { loadExport } from "@/data/load";
import type { Dataset } from "@/data/model";
import { ImportError, ImportErrorKind } from "@/data/parse";
import { useIsPhoneLandscape } from "@/hooks/useIsPhoneLandscape";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  type YearStats,
  computeYearStatsAsync,
} from "@/stats/computeYearStats";
import { translations } from "@/translations";
import { Locale } from "@/types/i18n";
import { detectLocale, getBrowserLanguages } from "@/utils/i18n";
import { withLoadingOverlay } from "@/utils/loadingOverlay";
import { preloadImages } from "@/utils/preloadImages";
import {
  REVEAL_DURATION_MS,
  getCenteredBlobKeyframes,
} from "@/utils/revealShapes";
import { withViewTransition } from "@/utils/viewTransition";

const IMAGE_PRELOAD_TIMEOUT_MS = 10_000;
/** `--container-story` in px; a blob sized to a wide window would rush over the story. */
const STORY_MAX_WIDTH = 420;

enum ViewKind {
  Import = "import",
  Selection = "selection",
  Story = "story",
}

interface ImportViewState {
  kind: ViewKind.Import;
  error?: ImportErrorKind;
}

interface SelectionViewState {
  kind: ViewKind.Selection;
  dataset: Dataset;
}

interface StoryViewState {
  kind: ViewKind.Story;
  dataset: Dataset;
  stats: YearStats;
}

type ActiveView = ImportViewState | SelectionViewState | StoryViewState;

const locale = detectLocale(getBrowserLanguages());
// Screen readers and hyphenation follow the page language, not the IntlProvider.
document.documentElement.lang = locale;

export default function App() {
  const [view, setView] = useState<ActiveView>({ kind: ViewKind.Import });
  const [isLoading, setIsLoading] = useState(false);
  const isPhoneLandscape = useIsPhoneLandscape();
  const prefersReducedMotion = usePrefersReducedMotion();

  const handleFile = useCallback(async (file: File) => {
    try {
      const dataset = await withLoadingOverlay(() => loadExport(file, locale), {
        onShow: () => setIsLoading(true),
        onHide: () => setIsLoading(false),
      });
      setView({ kind: ViewKind.Selection, dataset });
    } catch (error) {
      if (!(error instanceof ImportError)) {
        console.error(error);
      }

      setView({
        kind: ViewKind.Import,
        error:
          error instanceof ImportError
            ? error.kind
            : ImportErrorKind.InvalidFile,
      });
    }
  }, []);

  const handleStart = useCallback(
    async (dataset: Dataset, year: number, subjectId: number) => {
      try {
        const stats = await withLoadingOverlay(
          async () => {
            const yearStats = await computeYearStatsAsync(
              dataset,
              year,
              subjectId,
            );

            await preloadImages(
              getImageUrls(dataset, buildCardSequence(yearStats)),
              IMAGE_PRELOAD_TIMEOUT_MS,
            );

            return yearStats;
          },
          {
            onShow: () => setIsLoading(true),
            // Stays until the transition, so the story opens over it.
            onHide: () => {},
          },
        );
        withViewTransition(
          () => {
            setIsLoading(false);
            setView({ kind: ViewKind.Story, dataset, stats });
          },
          prefersReducedMotion
            ? undefined
            : {
                keyframes: getCenteredBlobKeyframes(STORY_MAX_WIDTH),
                duration: REVEAL_DURATION_MS,
              },
        );
      } catch (error) {
        setIsLoading(false);
        throw error;
      }
    },
    [prefersReducedMotion],
  );

  return (
    <IntlProvider
      locale={locale}
      defaultLocale={Locale.En}
      messages={translations[locale]}
    >
      <div className="contents" inert={isPhoneLandscape}>
        {view.kind === ViewKind.Import && (
          <ImportView
            error={view.error}
            isLoading={isLoading}
            onFile={handleFile}
          />
        )}
        {view.kind === ViewKind.Selection && (
          <SelectionView
            dataset={view.dataset}
            isLoading={isLoading}
            onStart={(year, subjectId) =>
              void handleStart(view.dataset, year, subjectId)
            }
            onBack={() => setView({ kind: ViewKind.Import })}
          />
        )}
        {view.kind === ViewKind.Story && (
          <StoryView
            dataset={view.dataset}
            stats={view.stats}
            onClose={() => setView({ kind: ViewKind.Import })}
          />
        )}
      </div>
      {isPhoneLandscape && <RotateOverlay />}
    </IntlProvider>
  );
}
