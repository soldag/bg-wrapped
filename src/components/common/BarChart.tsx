import { clsx } from "clsx";

export interface Bar {
  key: string | number;
  label: string;
  value: number;
  valueLabel?: string;
}

const RISE_MS = 500;

const getBarDelay = (index: number) => 250 + index * 50;

const SIZES = {
  large: {
    gap: "gap-2",
    value: "text-chip/none",
    label: "text-caption/none tracking-caps",
    bar: "rounded-chip",
    // The value above a bar and its gap, which the bar leaves free.
    valueSpace: 18,
  },
  compact: {
    gap: "gap-1",
    value: "text-caption/none",
    label: "text-micro/none",
    bar: "rounded-t-segment",
    valueSpace: 15,
  },
};

interface BarChartProps {
  bars: Bar[];
  peakIndex: number;
  barClassName: string;
  peakClassName: string;
  size?: keyof typeof SIZES;
  isAnimated?: boolean;
}

export default function BarChart({
  bars,
  peakIndex,
  barClassName,
  peakClassName,
  size = "large",
  isAnimated = false,
}: BarChartProps) {
  const style = SIZES[size];
  const max = Math.max(1, ...bars.map((bar) => bar.value));
  const columns = {
    gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`,
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2" aria-hidden="true">
      <div
        className={clsx("grid min-h-0 flex-1", style.gap)}
        style={columns}
        data-testid="bar-chart"
      >
        {bars.map((bar, index) => (
          <div
            key={bar.key}
            className="flex h-full min-w-0 flex-col items-center justify-end gap-1"
          >
            {bar.value > 0 && (
              <span
                className={clsx(
                  "font-display font-extrabold whitespace-nowrap tabular-nums",
                  style.value,
                  isAnimated && "animate-fade-in",
                )}
                style={
                  isAnimated
                    ? { animationDelay: `${getBarDelay(index) + RISE_MS}ms` }
                    : undefined
                }
              >
                {bar.valueLabel ?? bar.value}
              </span>
            )}
            <span
              className={clsx(
                "block min-h-1 w-full",
                style.bar,
                index === peakIndex ? peakClassName : barClassName,
                isAnimated && "origin-bottom animate-rise",
              )}
              style={{
                height: `calc((100% - ${style.valueSpace}px) * ${bar.value / max})`,
                ...(isAnimated && {
                  animationDelay: `${getBarDelay(index)}ms`,
                }),
              }}
            />
          </div>
        ))}
      </div>
      <div className={clsx("grid", style.gap)} style={columns}>
        {bars.map((bar) => (
          <span
            key={bar.key}
            className={clsx(
              "truncate text-center font-extrabold uppercase",
              style.label,
            )}
          >
            {bar.label}
          </span>
        ))}
      </div>
    </div>
  );
}
