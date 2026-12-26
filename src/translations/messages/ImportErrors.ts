import { defineMessages } from "react-intl";

export default defineMessages<{
  invalidFile: Record<string, never>;
  invalidFileHint: Record<string, never>;
  tooLarge: Record<string, never>;
  tooLargeHint: { maxSize: number };
  noPlays: Record<string, never>;
  noPlaysHint: Record<string, never>;
  retry: Record<string, never>;
}>({
  invalidFile: {
    id: "ImportErrors.invalidFile",
    defaultMessage: "This doesn't look like a BG Stats export",
  },
  invalidFileHint: {
    id: "ImportErrors.invalidFileHint",
    defaultMessage:
      "Pick the BGStatsExport.json file you exported from the BG Stats app.",
  },
  tooLarge: {
    id: "ImportErrors.tooLarge",
    defaultMessage: "This file is too large for this device",
  },
  tooLargeHint: {
    id: "ImportErrors.tooLargeHint",
    defaultMessage:
      "Files up to {maxSize, number}\u00a0MB are supported. Open BG Wrapped on a computer, or pick a smaller export.",
  },
  noPlays: {
    id: "ImportErrors.noPlays",
    defaultMessage: "This export doesn't contain any plays",
  },
  noPlaysHint: {
    id: "ImportErrors.noPlaysHint",
    defaultMessage:
      "Log some plays in BG Stats, export again and pick the new file.",
  },
  retry: {
    id: "ImportErrors.retry",
    defaultMessage: "Choose another file",
  },
});
