import { wait } from "@/utils/wait";

function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.referrerPolicy = "no-referrer";
    image.src = url;
  });
}

/** Waits until every image has loaded or failed, but at most `timeoutMs`; the rest keep loading. */
export async function preloadImages(
  urls: readonly string[],
  timeoutMs: number,
): Promise<void> {
  await Promise.race([Promise.all(urls.map(preloadImage)), wait(timeoutMs)]);
}
