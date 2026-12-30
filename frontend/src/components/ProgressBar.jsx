const ProgressBar = ({
  percent = 0,
  completedCount,
  totalLessons,
  label = "Course Progress",
  height = "md",
}) => {
    
  const clampedPercent = Math.max(0, Math.min(100, Number(percent) || 0));

  const heightClass =
    height === "sm" ? "h-1.5" : height === "lg" ? "h-3.5" : "h-2.5";

  const hasCounts =
    typeof completedCount === "number" && typeof totalLessons === "number";

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <div className="flex items-center gap-2 text-gray-600">
          {hasCounts && (
            <span className="text-xs">
              {completedCount}/{totalLessons} lessons
            </span>
          )}
          <span className="font-semibold text-blue-600">{clampedPercent}%</span>
        </div>
      </div>

      <div
        className={`w-full overflow-hidden rounded-full bg-gray-200 ${heightClass}`}
        role="progressbar"
        aria-valuenow={clampedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`${heightClass} rounded-full bg-blue-600 transition-all duration-300`}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;