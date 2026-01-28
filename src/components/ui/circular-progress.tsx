import { cn } from "@/lib/utils";

interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showValue?: boolean;
}

export function CircularProgress({
  value,
  size = 44,
  strokeWidth = 3.5,
  className,
  showValue = true,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  // Color thresholds: 75+ green, 50-74 yellow, 30-49 orange, <30 red
  const getColor = (score: number) => {
    if (score >= 75) return "stroke-success";
    if (score >= 50) return "stroke-warning";
    if (score >= 30) return "stroke-orange-500";
    return "stroke-destructive";
  };

  const getTextColor = (score: number) => {
    if (score >= 75) return "text-success";
    if (score >= 50) return "text-warning";
    if (score >= 30) return "text-orange-500";
    return "text-destructive";
  };

  const getTrackColor = (score: number) => {
    if (score >= 75) return "stroke-success/15";
    if (score >= 50) return "stroke-warning/15";
    if (score >= 30) return "stroke-orange-500/15";
    return "stroke-destructive/15";
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={getTrackColor(value)}
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn("transition-all duration-700 ease-out", getColor(value))}
        />
      </svg>
      {showValue && (
        <span className={cn(
          "absolute text-[11px] font-semibold",
          getTextColor(value)
        )}>
          {value}%
        </span>
      )}
    </div>
  );
}