import { domToBlob } from "modern-screenshot";

export enum ShareResult {
  Shared = "shared",
  Downloaded = "downloaded",
  Cancelled = "cancelled",
}

/** Renders the element as a PNG at `scale` times its size. */
export function renderImage(element: HTMLElement, scale = 2): Promise<Blob> {
  return domToBlob(element, { scale, type: "image/png" });
}

/** Saves the image as a file download. */
export function downloadImage(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Revoke later: some browsers start the download asynchronously.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Opens the share sheet with the image, else downloads it. */
export async function shareImage(
  blob: Blob,
  fileName: string,
  title: string,
): Promise<ShareResult> {
  const file = new File([blob], fileName, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return ShareResult.Shared;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return ShareResult.Cancelled;
      }
      // e.g. NotAllowedError when the click no longer counts as the trigger.
    }
  }

  downloadImage(blob, fileName);
  return ShareResult.Downloaded;
}
