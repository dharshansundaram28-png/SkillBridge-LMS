const RatingStars = ({
  rating = 0,
  onChange = null,
  size = "md",
  showValue = false,
}) => {
  const numericRating = Number(rating) || 0;
  const isInteractive = typeof onChange === "function";

  const sizeClass =
    size === "sm" ? "text-sm" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className="inline-flex items-center gap-1" aria-label={`Rating ${numericRating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(numericRating);

        if (isInteractive) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={`Rate ${star} out of 5`}
              className={`${sizeClass} leading-none transition-transform hover:scale-110 cursor-pointer ${
                filled ? "text-amber-400" : "text-gray-300"
              }`}
            >
              ★
            </button>
          );
        }

        return (
          <span
            key={star}
            className={`${sizeClass} leading-none ${
              filled ? "text-amber-400" : "text-gray-300"
            }`}
          >
            ★
          </span>
        );
      })}

      {showValue && (
        <span className="ml-1.5 text-sm font-medium text-gray-700">
          {numericRating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default RatingStars;