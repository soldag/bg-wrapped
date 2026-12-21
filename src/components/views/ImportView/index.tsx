import { clsx } from "clsx";
import { type DragEvent, useState } from "react";
import { FormattedMessage } from "react-intl";

import poweredByBggLogo from "@/assets/powered-by-bgg.png";
import LoadingOverlay from "@/components/common/LoadingOverlay";
import PhoneFrame from "@/components/common/PhoneFrame";
import ErrorMessage from "@/components/views/ImportView/components/ErrorMessage";
import FilePicker from "@/components/views/ImportView/components/FilePicker";
import type { ImportErrorKind } from "@/data/parse";
import { CHAPTER_BG, CHAPTER_ORDER } from "@/types/chapters";

interface ImportIntroProps {
  isDragOver: boolean;
  onFile: (file: File) => void;
}

function ImportIntro({ isDragOver, onFile }: ImportIntroProps) {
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
          defaultMessage={"Your year\non the\ntable."}
        />
      </h1>
      <p className="text-body/normal font-semibold text-pretty">
        <FormattedMessage
          id="ImportView.intro"
          defaultMessage="Load your BG Stats export and tap through your year in board games."
        />
      </p>
      <p className="text-note/relaxed font-medium text-pretty">
        <FormattedMessage
          id="ImportView.howToExport"
          defaultMessage="To export, open BG Stats and go to Settings → Export, import and backup → Mail or share Export. You'll get a file called <b>BGStatsExport.json</b>."
          values={{ b: (chunks) => <b>{chunks}</b> }}
        />
      </p>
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
          ) : (
            <FormattedMessage
              id="ImportView.chooseHint"
              defaultMessage="or drag BGStatsExport.json onto this screen"
            />
          )}
        </span>
      </FilePicker>
      <p className="text-center text-chip font-bold">
        <FormattedMessage
          id="ImportView.privacy"
          defaultMessage="Your file never leaves this device."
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
