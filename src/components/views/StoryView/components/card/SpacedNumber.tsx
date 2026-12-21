const SEPARATOR = /([.,'’\s\u202f])/;

interface SpacedNumberProps {
  text: string;
}

/** Spaces out separators, which the tight tracking pushes into the digits. */
export default function SpacedNumber({ text }: SpacedNumberProps) {
  return text.split(SEPARATOR).map((part, index) =>
    index % 2 === 1 ? (
      // Split parts keep their order, so the index is a stable key.
      // eslint-disable-next-line @eslint-react/no-array-index-key
      <span key={index} className="mx-[0.05em]">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
