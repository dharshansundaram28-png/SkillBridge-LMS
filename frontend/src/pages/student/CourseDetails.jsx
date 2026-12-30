import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCourseError,
  clearCurrentCourse,
  fetchCourseById,
} from "../../store/courseSlice";
import {
  checkEnrollmentStatus,
  enrollInCourse,
  resetEnrollmentState,
} from "../../store/enrollmentSlice";
import lessonService from "../../services/lessonService";

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentCourse, loading, error } = useSelector((state) => state.courses);
  const { user, token } = useSelector((state) => state.auth || {});
  const {
    isEnrolled,
    currentEnrollment,
    isLoading: enrollLoading,
    isError: enrollError,
    isSuccess: enrollSuccess,
    message: enrollMessage,
  } = useSelector((state) => state.enrollment);

  const [lessons, setLessons] = useState([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    dispatch(fetchCourseById(id));

    if (token && user?.role === "student") {
      dispatch(checkEnrollmentStatus(id));
    }

    return () => {
      dispatch(clearCourseError());
      dispatch(clearCurrentCourse());
      dispatch(resetEnrollmentState());
    };
  }, [dispatch, id, token, user?.role]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const loadLessons = async () => {
      try {
        setLessonsLoading(true);
        const data = await lessonService.getLessonsByCourse(id);
        const list = Array.isArray(data)
          ? data
          : data?.lessons || data?.data || [];
        if (active) {
          setLessons(list);
        }
      } catch {
        if (active) {
          setLessons(
            Array.isArray(currentCourse?.lessons) ? currentCourse.lessons : []
          );
        }
      } finally {
        if (active) {
          setLessonsLoading(false);
        }
      }
    };

    loadLessons();
    return () => {
      active = false;
    };
  }, [id, currentCourse?.lessons]);

  const handleEnroll = () => {
    if (!token || !user) {
      navigate("/login", { state: { from: `/courses/${id}` } });
      return;
    }

    if (user.role !== "student") {
      return;
    }

    dispatch(resetEnrollmentState());
    dispatch(enrollInCourse(id));
  };

  if (loading && !currentCourse) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-slate-500">
        Loading course details...
      </div>
    );
  }

  if (error && !currentCourse) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
        <Link
          to="/courses"
          className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Back to Courses
        </Link>
      </div>
    );
  }

  if (!currentCourse) {
    return null;
  }

  const priceLabel =
    Number(currentCourse.price) > 0 ? `₹${currentCourse.price}` : "Free";
  const instructorName =
    typeof currentCourse.instructor === "object"
      ? currentCourse.instructor?.name || "Instructor"
      : "Instructor";
  const completedCount = Array.isArray(currentEnrollment?.completedLessons)
    ? currentEnrollment.completedLessons.length
    : 0;

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Back to Courses
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">
                {currentCourse.category || "General"}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                {lessons.length} Lesson{lessons.length === 1 ? "" : "s"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {currentCourse.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {currentCourse.description}
            </p>

            <p className="text-xs text-slate-500">
              Instructor:{" "}
              <span className="font-semibold text-slate-800">
                {instructorName}
              </span>
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500">
                Course Price
              </p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {priceLabel}
              </p>
            </div>

            {enrollError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                {enrollMessage || "Could not complete enrollment"}
              </div>
            )}

            {enrollSuccess && isEnrolled && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-700">
                {enrollMessage || "Enrolled successfully!"}
              </div>
            )}

            {user?.role === "student" && isEnrolled ? (
              <div className="space-y-2">
                <div className="rounded-lg bg-emerald-100 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
                  Enrolled ({completedCount}/{lessons.length} lessons done)
                </div>
                <Link
                  to={`/student/courses/${id}/player`}
                  className="block w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Open Course Player
                </Link>
                <Link
                  to="/student/my-learning"
                  className="block w-full rounded-lg bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-slate-800"
                >
                  My Learning
                </Link>
              </div>
            ) : user && user.role !== "student" ? (
              <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-xs text-slate-600">
                Enrollment is available for student accounts only.
              </div>
            ) : (
              <button
                type="button"
                disabled={enrollLoading}
                onClick={handleEnroll}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
              >
                {enrollLoading
                  ? "Enrolling..."
                  : token
                  ? "Enroll Now"
                  : "Login to Enroll"}
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Course Lessons</h2>
          {lessonsLoading && lessons.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Loading lessons...</p>
          ) : lessons.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Lessons will be published by the instructor soon.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {lessons.map((lesson, idx) => (
                <li
                  key={lesson._id || idx}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-slate-900">
                        {lesson.order ?? idx + 1}. {lesson.title}
                      </p>
                      {lesson.isFreePreview && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                          Free Preview
                        </span>
                      )}
                    </div>
                    {lesson.description ? (
                      <p className="text-xs text-slate-500 mt-0.5">
                        {lesson.description}
                      </p>
                    ) : null}
                  </div>
                  {lesson.duration ? (
                    <span className="shrink-0 text-xs text-slate-500">
                      {lesson.duration} min
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;