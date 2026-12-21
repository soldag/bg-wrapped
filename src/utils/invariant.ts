/** Throws a generic message in production. */
export function invariant(
  condition: unknown,
  message: string,
): asserts condition {
  if (condition) {
    return;
  }

  throw new Error(import.meta.env.PROD ? "Invariant failed" : message);
}
