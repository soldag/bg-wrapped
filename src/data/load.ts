import { buildDataset } from "@/data/build";
import type { Dataset } from "@/data/model";
import {
  ImportError,
  ImportErrorKind,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
  parseExport,
} from "@/data/parse";
import { yieldToBrowser } from "@/utils/loadingOverlay";

/** Yields between steps so the loading view can appear. */
export async function loadExport(file: Blob, locale: string): Promise<Dataset> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new ImportError(
      ImportErrorKind.TooLarge,
      `The file is larger than ${MAX_FILE_SIZE_MB} MB.`,
    );
  }

  const text = await file.text();
  await yieldToBrowser();
  const raw = parseExport(text);
  await yieldToBrowser();
  const dataset = buildDataset(raw, locale);
  if (dataset.plays.length === 0) {
    throw new ImportError(ImportErrorKind.NoPlays, "The export has no plays.");
  }

  return dataset;
}
