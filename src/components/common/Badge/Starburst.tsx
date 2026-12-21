import { clsx } from "clsx";

/** The design's 16-point starburst. */
const STARBURST =
  "polygon(50% 0%,64.5% 14.9%,85.4% 14.6%,85.1% 35.5%,100% 50%,85.1% 64.5%,85.4% 85.4%,64.5% 85.1%,50% 100%,35.5% 85.1%,14.6% 85.4%,14.9% 64.5%,0% 50%,14.9% 35.5%,14.6% 14.6%,35.5% 14.9%)";

interface StarburstProps {
  /** Fill, rotation etc. of the shape; it always covers its parent. */
  className: string;
}

export default function Starburst({ className }: StarburstProps) {
  return (
    <span
      className={clsx("absolute inset-0", className)}
      style={{ clipPath: STARBURST }}
    />
  );
}
