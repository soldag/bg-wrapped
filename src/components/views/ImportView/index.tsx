import { clsx } from "clsx";
import { type DragEvent, useState } from "react";
import {
  FormattedMessage,
  type MessageDescriptor,
  defineMessages,
} from "react-intl";

import poweredByBggLogo from "@/assets/powered-by-bgg.png";
import LoadingOverlay from "@/components/common/LoadingOverlay";
import PhoneFrame from "@/components/common/PhoneFrame";
import ErrorMessage from "@/components/views/ImportView/components/ErrorMessage";
import FilePicker from "@/components/views/ImportView/components/FilePicker";
import type { ImportErrorKind } from "@/data/parse";
import { useHasMouse } from "@/hooks/useHasMouse";
import { CHAPTER_BG, CHAPTER_ORDER } from "@/types/chapters";

const EXPORT_FILE_NAME = "BGStatsExport.json";

const EXPORT_STEPS: MessageDescriptor[] = Object.values(
  defineMessages({
    open: {
      id: "ImportView.steps.open",
      defaultMessage:
        "In BG Stats, open <b>Settings → Export, import and backup</b>",
    },
    save: {
      id: "ImportView.steps.save",
      defaultMessage: "Tap <b>Export backup file</b> and save the file",
    },
    choose: {
      id: "ImportView.steps.choose",
      defaultMessage: "Choose <b>BGStatsExport.json</b> here",
    },
  }),
);

interface ImportIntroProps {
  isDragOver: boolean;
  onFile: (file: File) => void;
}

function ImportIntro({ isDragOver, onFile }: ImportIntroProps) {
  const hasMouse = useHasMouse();

  return (
    <>
      <div className="mt-1 flex gap-1" aria-hidden="true">
        {CHAPTER_ORDER.map((chapter) => (
          <span
            key={chapter}
            className={clsx(
              "block h-2 flex-1 rounded-chip",
              CHAPTER_BG[chapter],
            )}
          />
        ))}
      </div>
      <h1 className="mt-2 font-display text-fluid-xl font-extrabold tracking-display whitespace-pre-line uppercase">
        <FormattedMessage
          id="ImportView.title"
          defaultMessage={"Your year\non the table"}
        />
      </h1>
      <p className="text-body/normal font-semibold text-pretty">
        <FormattedMessage
          id="ImportView.intro"
          defaultMessage="Your year in review, made from your BG Stats plays. See which games hit the table most, who you played with and how often you won."
        />
      </p>
      <ol className="mt-2 flex flex-col gap-3">
        {EXPORT_STEPS.map((step, index) => (
          <li key={step.id} className="flex items-start gap-3">
            <span className="flex size-5 flex-none items-center justify-center rounded-full bg-ink text-chip font-extrabold text-paper">
              {index + 1}
            </span>
            <span className="text-note/5 font-medium text-pretty">
              <FormattedMessage
                {...step}
                values={{ b: (chunks) => <b>{chunks}</b> }}
              />
            </span>
          </li>
        ))}
      </ol>
      <div className="flex-1" />
      <FilePicker
        onFile={onFile}
        className={
          isDragOver ? "border-dashed bg-ink text-profile" : "bg-plays text-ink"
        }
      >
        <span className="font-display text-display-xs font-extrabold uppercase">
          {isDragOver ? (
            <FormattedMessage
              id="ImportView.dropTitle"
              defaultMessage="Drop it here"
            />
          ) : (
            <FormattedMessage
              id="ImportView.chooseTitle"
              defaultMessage="Choose your export"
            />
          )}
        </span>
        <span className="text-chip font-semibold">
          {isDragOver ? (
            <FormattedMessage
              id="ImportView.dropHint"
              defaultMessage="Let go to load BGStatsExport.json"
            />
          ) : hasMouse ? (
            <FormattedMessage
              id="ImportView.chooseHint"
              defaultMessage="or drag BGStatsExport.json onto this screen"
            />
          ) : (
            EXPORT_FILE_NAME
          )}
        </span>
      </FilePicker>
      <p className="text-center text-chip font-bold">
        <FormattedMessage
          id="ImportView.privacy"
          defaultMessage="Your file stays on your device."
        />
      </p>
      <img
        src={poweredByBggLogo}
        alt="Powered by BGG"
        width={1200}
        height={352}
        className="mx-auto mt-3 h-10 w-auto"
      />
    </>
  );
}

interface ImportViewProps {
  isLoading?: boolean;
  error?: ImportErrorKind;
  onFile: (file: File) => void;
}

export default function ImportView({
  error,
  isLoading,
  onFile,
}: ImportViewProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) {
      onFile(file);
    }
  };

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  return (
    <PhoneFrame className="bg-paper text-ink">
      <main
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
      >
        <span className="label">
          <FormattedMessage id="ImportView.brand" defaultMessage="BG Wrapped" />
        </span>
        {error ? (
          <ErrorMessage kind={error} onFile={onFile} />
        ) : (
          <ImportIntro isDragOver={isDragOver} onFile={onFile} />
        )}
      </main>
      {isLoading && (
        <LoadingOverlay
          label={
            <FormattedMessage
              id="ImportView.loading"
              defaultMessage="Counting your plays…"
            />
          }
        />
      )}
    </PhoneFrame>
  );
}
