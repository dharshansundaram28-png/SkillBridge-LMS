import RatingStars from "./RatingStars";

const ReviewCard = ({
  review,
  currentUserId,
  currentUserRole,
  onEdit,
  onDelete,
}) => {
  const studentName =
    typeof review?.student === "object"
      ? review.student?.name || "Student"
      : "Student";

  const studentId =
    typeof review?.student === "object" ? review.student?._id : review?.student;

  const canModify =
    (currentUserId && String(studentId) === String(currentUserId)) ||
    currentUserRole === "admin";

  const formattedDate = review?.createdAt
    ? new Date(review.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">{studentName}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <RatingStars rating={review?.rating || 0} size="sm" />
            {formattedDate && (
              <span className="text-xs text-slate-400">{formattedDate}</span>
            )}
          </div>
        </div>

        {canModify && (onEdit || onDelete) && (
          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(review)}
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(review._id)}
                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>

      {review?.comment ? (
        <p className="text-sm text-slate-700 leading-relaxed">
          {review.comment}
        </p>
      ) : null}
    </div>
  );
};

export default ReviewCard;