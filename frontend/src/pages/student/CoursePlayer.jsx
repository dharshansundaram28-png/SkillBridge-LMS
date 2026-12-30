import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearProgress,
  fetchCourseProgress,
  markLessonComplete,
  unmarkLessonComplete,
} from "../../store/progressSlice";
import lessonService from "../../services/lessonService";
import reviewService from "../../services/reviewService";
import VideoPlayer from "../../components/VideoPlayer";
import ProgressBar from "../../components/ProgressBar";
import RatingStars from "../../components/RatingStars";
import ReviewCard from "../../components/ReviewCard";
import Loader from "../../components/Loader";

const CoursePlayer = () => {
  const { id: courseId } = useParams();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth || {});
  const {
    completedLessons,
    totalLessons,
    progressPercent,
    loading: progressLoading,
    updating: progressUpdating,
    error: progressError,
  } = useSelector((state) => state.progress);

  const [lessons, setLessons] = useState([]);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [lessonsLoading, setLessonsLoading] = useState(true);
  const [lessonsError, setLessonsError] = useState("");

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingReviewId, setEditingReviewId] = useState(null);

  const loadLessons = async () => {
    try {
      setLessonsLoading(true);
      setLessonsError("");
      const data = await lessonService.getLessonsByCourse(courseId);
      const list = Array.isArray(data) ? data : data?.lessons || [];
      setLessons(list);
      if (list.length > 0 && !activeLessonId) {
        setActiveLessonId(list[0]._id);
      }
    } catch (err) {
      setLessonsError(err.response?.data?.message || "Failed to load lessons.");
    } finally {
      setLessonsLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      setReviewsLoading(true);
      setReviewError("");
      const data = await reviewService.getReviewsByCourse(courseId);
      const list = Array.isArray(data) ? data : data?.reviews || [];
      setReviews(list);
    } catch (err) {
      setReviewError(err.response?.data?.message || "Failed to load reviews.");
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    if (!courseId) return;

    loadLessons();
    loadReviews();
    dispatch(fetchCourseProgress(courseId));

    return () => {
      dispatch(clearProgress());
    };
  }, [courseId, dispatch]);

  const activeLesson =
    lessons.find((item) => item._id === activeLessonId) || lessons[0] || null;

  const activeLessonIndex = activeLesson
    ? lessons.findIndex((item) => item._id === activeLesson._id)
    : -1;

  const isActiveLessonCompleted = activeLesson
    ? completedLessons.includes(String(activeLesson._id))
    : false;

  const resolvedTotalLessons = lessons.length || totalLessons;
  const resolvedPercent =
    resolvedTotalLessons > 0
      ? Math.round((completedLessons.length / resolvedTotalLessons) * 100)
      : progressPercent;

  const handleToggleComplete = async () => {
    if (!activeLesson?._id || progressUpdating) return;

    if (isActiveLessonCompleted) {
      await dispatch(
        unmarkLessonComplete({ courseId, lessonId: activeLesson._id })
      );
    } else {
      await dispatch(
        markLessonComplete({ courseId, lessonId: activeLesson._id })
      );
    }
  };

  const handleSelectLesson = (lessonId) => {
    setActiveLessonId(lessonId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevNext = (direction) => {
    if (activeLessonIndex === -1) return;
    const nextIdx = activeLessonIndex + direction;
    if (nextIdx >= 0 && nextIdx < lessons.length) {
      handleSelectLesson(lessons[nextIdx]._id);
    }
  };

  const resetReviewForm = () => {
    setRating(5);
    setComment("");
    setEditingReviewId(null);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (rating < 1 || rating > 5) {
      setReviewError("Please select a rating between 1 and 5 stars.");
      return;
    }

    try {
      setReviewSubmitting(true);
      const payload = {
        rating: Number(rating),
        comment: comment.trim(),
      };

      if (editingReviewId) {
        await reviewService.updateReview(editingReviewId, payload);
        setReviewSuccess("Review updated successfully.");
      } else {
        await reviewService.createReview(courseId, payload);
        setReviewSuccess("Review submitted successfully.");
      }

      resetReviewForm();
      await loadReviews();
    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
          (editingReviewId
            ? "Failed to update review."
            : "Failed to submit review.")
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReviewId(review._id);
    setRating(Number(review.rating) || 5);
    setComment(review.comment || "");
    setReviewError("");
    setReviewSuccess("");
  };

  const handleDeleteReview = async (reviewId) => {
    const confirmed = window.confirm("Delete this review?");
    if (!confirmed) return;

    try {
      setReviewError("");
      setReviewSuccess("");
      await reviewService.deleteReview(reviewId);
      setReviewSuccess("Review deleted.");
      if (editingReviewId === reviewId) {
        resetReviewForm();
      }
      await loadReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || "Failed to delete review.");
    }
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
        reviews.length
      : 0;

  if (lessonsLoading && lessons.length === 0) {
    return <Loader label="Loading course player..." fullScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              to="/student/my-learning"
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              ← Back to My Learning
            </Link>
            <h1 className="text-2xl font-bold text-slate-900">Course Player</h1>
          </div>

          <Link
            to={`/courses/${courseId}`}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Course Details
          </Link>
        </div>

        {/* Progress Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ProgressBar
            percent={resolvedPercent}
            completedCount={completedLessons.length}
            totalLessons={resolvedTotalLessons}
            label="Your Progress"
          />
          {progressError && (
            <p className="mt-2 text-xs text-rose-600">{progressError}</p>
          )}
        </div>

        {lessonsError ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {lessonsError}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Video Area */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
                <VideoPlayer lesson={activeLesson} />

                {activeLesson && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={activeLessonIndex <= 0}
                        onClick={() => handlePrevNext(-1)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        ← Previous
                      </button>
                      <button
                        type="button"
                        disabled={
                          activeLessonIndex === -1 ||
                          activeLessonIndex >= lessons.length - 1
                        }
                        onClick={() => handlePrevNext(1)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                      >
                        Next →
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={progressUpdating || progressLoading}
                      onClick={handleToggleComplete}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                        isActiveLessonCompleted
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-indigo-600 text-white hover:bg-indigo-500"
                      }`}
                    >
                      {progressUpdating
                        ? "Saving..."
                        : isActiveLessonCompleted
                        ? "✓ Completed (Undo)"
                        : "Mark as Completed"}
                    </button>
                  </div>
                )}
              </div>

              {/* Reviews Section */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Course Reviews ({reviews.length})
                    </h2>
                    {reviews.length > 0 && (
                      <div className="mt-1 flex items-center gap-2">
                        <RatingStars
                          rating={averageRating}
                          size="sm"
                          showValue
                        />
                        <span className="text-xs text-slate-500">
                          average rating
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Add / Edit Review Form */}
                <form
                  onSubmit={handleReviewSubmit}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900">
                      {editingReviewId ? "Edit Your Review" : "Leave a Review"}
                    </p>
                    {editingReviewId && (
                      <button
                        type="button"
                        onClick={resetReviewForm}
                        className="text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  {reviewError && (
                    <p className="text-xs text-rose-600">{reviewError}</p>
                  )}
                  {reviewSuccess && (
                    <p className="text-xs text-emerald-700">{reviewSuccess}</p>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      Your rating:
                    </span>
                    <RatingStars
                      rating={rating}
                      onChange={setRating}
                      size="lg"
                    />
                  </div>

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    placeholder="Share what you learned or what could be improved..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />

                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                  >
                    {reviewSubmitting
                      ? "Saving..."
                      : editingReviewId
                      ? "Update Review"
                      : "Submit Review"}
                  </button>
                </form>

                {/* Review List */}
                {reviewsLoading ? (
                  <Loader label="Loading reviews..." />
                ) : reviews.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No reviews yet. Be the first to review this course!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((review) => (
                      <ReviewCard
                        key={review._id}
                        review={review}
                        currentUserId={user?._id || user?.id}
                        currentUserRole={user?.role}
                        onEdit={handleEditReview}
                        onDelete={handleDeleteReview}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Lesson Sidebar */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
              <h2 className="text-base font-bold text-slate-900 mb-3">
                Lessons ({lessons.length})
              </h2>

              {lessons.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No lessons available for this course yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {lessons.map((lesson, idx) => {
                    const isSelected = activeLesson?._id === lesson._id;
                    const isDone = completedLessons.includes(
                      String(lesson._id)
                    );

                    return (
                      <li key={lesson._id}>
                        <button
                          type="button"
                          onClick={() => handleSelectLesson(lesson._id)}
                          className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-50/70"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-medium text-slate-900">
                              {lesson.order ?? idx + 1}. {lesson.title}
                            </span>
                            {isDone && (
                              <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                                Done
                              </span>
                            )}
                          </div>
                          {lesson.duration ? (
                            <p className="mt-1 text-xs text-slate-500">
                              {lesson.duration} min
                            </p>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursePlayer;