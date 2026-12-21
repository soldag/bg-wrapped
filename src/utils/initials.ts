/** Up to two uppercase initials from the first words of the name. */
export function getInitials(name: string): string {
  return name
    .trim()
    .split(/[\s\-–]+/)
    .filter((part) => /\p{L}|\p{N}/u.test(part))
    .slice(0, 2)
    .map((part) => [...part.replace(/^[^\p{L}\p{N}]+/u, "")][0] ?? "")
    .join("")
    .toLocaleUpperCase();
}
