import { clsx } from "clsx";
import { FormattedMessage } from "react-intl";

import FilePicker from "@/components/views/ImportView/components/FilePicker";
import { ImportErrorKind, MAX_FILE_SIZE_MB } from "@/data/parse";
import ImportErrors from "@/translations/messages/ImportErrors";

interface ErrorMessageProps {
  kind: ImportErrorKind;
  onFile: (file: File) => void;
}

const BLOCKS = [
  { left: 6, bottom: 1, rotate: -8, color: "bg-plays" },
  { left: 70, bottom: 0, rotate: 6, color: "bg-competition" },
  { left: 38, bottom: 58, rotate: -3, color: "bg-social" },
  { left: 150, bottom: 7, rotate: 24, color: "bg-collection" },
  { left: 226, bottom: 10, rotate: -38, color: "bg-profile" },
];

interface TitleProps {
  kind: ImportErrorKind;
}

function Title({ kind }: TitleProps) {
  switch (kind) {
    case ImportErrorKind.InvalidFile:
      return <FormattedMessage {...ImportErrors.invalidFile} />;
    case ImportErrorKind.TooLarge:
      return <FormattedMessage {...ImportErrors.tooLarge} />;
    case ImportErrorKind.NoPlays:
      return <FormattedMessage {...ImportErrors.noPlays} />;
  }
}

interface HintProps {
  kind: ImportErrorKind;
}

function Hint({ kind }: HintProps) {
  switch (kind) {
    case ImportErrorKind.InvalidFile:
      return <FormattedMessage {...ImportErrors.invalidFileHint} />;
    case ImportErrorKind.TooLarge:
      return (
        <FormattedMessage
          {...ImportErrors.tooLargeHint}
          values={{ maxSize: MAX_FILE_SIZE_MB }}
        />
      );
    case ImportErrorKind.NoPlays:
      return <FormattedMessage {...ImportErrors.noPlaysHint} />;
  }
}

export default function ErrorMessage({ kind, onFile }: ErrorMessageProps) {
  return (
    <div role="alert" className="flex flex-1 flex-col gap-4">
      <div className="relative mt-2 h-38" aria-hidden="true">
        {BLOCKS.map((block, index) => (
          <span
            key={block.color}
            className={clsx(
              "smooth-edges absolute size-16 animate-fall rounded-tile border-3 border-ink",
              block.color,
            )}
            style={{
              left: block.left,
              bottom: block.bottom,
              rotate: `${block.rotate}deg`,
              animationDelay: `${index * 70}ms`,
            }}
          />
        ))}
        <span className="absolute inset-x-0 -bottom-2 h-1 rounded-segment bg-ink" />
      </div>
      <h1 className="mt-3 font-display text-fluid-md font-extrabold tracking-display text-balance uppercase">
        <Title kind={kind} />
      </h1>
      <p className="text-lead/normal font-semibold text-pretty">
        <Hint kind={kind} />
      </p>
      <div className="flex-1" />
      <FilePicker onFile={onFile} className="bg-plays text-ink">
        <span className="font-display text-display-xs font-extrabold uppercase">
          <FormattedMessage {...ImportErrors.retry} />
        </span>
      </FilePicker>
    </div>
  );
}
