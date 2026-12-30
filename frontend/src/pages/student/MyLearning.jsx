import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyEnrollments,
  resetEnrollmentState,
  unenrollFromCourse,
  toggleLessonCompletion,
} from "../../store/enrollmentSlice";
import lessonService from "../../services/lessonService";

const getCourseId = (enrollment) =>
  typeof enrollment?.course === "object"
    ? enrollment.course?._id
    : enrollment?.course;

const MyLearning = () => {
  const dispatch = useDispatch();
  const { enrollments, isLoading, isError, message } = useSelector(
    (state) => state.enrollment
  );
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState(null);
  const [lessonsByCourse, setLessonsByCourse] = useState({});
  const [lessonsLoading, setLessonsLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchMyEnrollments());
    return () => {
      dispatch(resetEnrollmentState());
    };
  }, [dispatch]);

  const activeEnrollment =
    enrollments.find((item) => item._id === selectedEnrollmentId) ||
    enrollments[0] ||
    null;

  const activeCourse =
    activeEnrollment && typeof activeEnrollment.course === "object"
      ? activeEnrollment.course
      : null;

  useEffect(() => {
    const courseIds = [
      ...new Set(enrollments.map(getCourseId).filter(Boolean).map(String)),
    ];

    if (courseIds.length === 0) return;

    let active = true;
    const loadAllLessons = async () => {
      try {
        setLessonsLoading(true);
        const entries = await Promise.all(
          courseIds.map(async (courseId) => {
            try {
              const data = await lessonService.getLessonsByCourse(courseId);
              const list = Array.isArray(data)
                ? data
                : data?.lessons || data?.data || [];
              return [courseId, list];
            } catch {
              return [courseId, null];
            }
          })
        );

        if (!active) return;

        setLessonsByCourse((prev) => {
          const next = { ...prev };
          for (const [courseId, list] of entries) {
            if (Array.isArray(list)) {
              next[courseId] = list;
            }
          }
          return next;
        });
      } finally {
        if (active) setLessonsLoading(false);
      }
    };

    loadAllLessons();
    return () => {
      active = false;
    };
  }, [enrollments]);

  const activeCourseId = getCourseId(activeEnrollment);
  const lessons =
    (activeCourseId && lessonsByCourse[String(activeCourseId)]) ||
    (Array.isArray(activeCourse?.lessons) ? activeCourse.lessons : []);

  const completedLessons = Array.isArray(activeEnrollment?.completedLessons)
    ? activeEnrollment.completedLessons.map(String)
    : [];

  const computedPercent =
    lessons.length > 0
      ? Math.min(100, Math.round((completedLessons.length / lessons.length) * 100))
      : 0;

  const handleToggleLesson = (lessonId) => {
    if (!activeCourseId || !lessonId) return;
    dispatch(
      toggleLessonCompletion({
        courseId: activeCourseId,
        lessonId,
      })
    );
  };

  const handleUnenroll = async () => {
    if (!activeCourseId || isLoading) return;
    const title = activeCourse?.title || "this course";
    const ok = window.confirm(
      `Remove "${title}" from your enrollments?`
    );
    if (!ok) return;

    const result = await dispatch(unenrollFromCourse(activeCourseId));
    if (unenrollFromCourse.fulfilled.match(result)) {
      setSelectedEnrollmentId(null);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              My Learning
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track enrolled courses and mark lessons as completed.
            </p>
          </div>
          <Link
            to="/courses"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Browse Courses
          </Link>
        </div>

        {isError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {message || "Failed to load enrollments"}
          </div>
        )}

        {isLoading && enrollments.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading your enrolled courses...
          </div>
        ) : enrollments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
            <p className="text-base font-semibold text-slate-800">
              No enrollments yet
            </p>
            <p className="text-sm text-slate-500">
              Enroll in an approved course to start tracking lesson progress.
            </p>
            <Link
              to="/courses"
              className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Explore Courses
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Enrolled Courses List */}
            <div className="space-y-3">
              {enrollments.map((enrollment) => {
                const course =
                  typeof enrollment.course === "object"
                    ? enrollment.course
                    : {};
                const courseId = getCourseId(enrollment);
                const isSelected = activeEnrollment?._id === enrollment._id;
                const cachedLessons = courseId
                  ? lessonsByCourse[String(courseId)]
                  : null;
                const totalLessons = Array.isArray(cachedLessons)
                  ? cachedLessons.length
                  : typeof course?.totalLessons === "number"
                  ? course.totalLessons
                  : Array.isArray(course?.lessons)
                  ? course.lessons.length
                  : 0;
                const doneCount = Array.isArray(enrollment.completedLessons)
                  ? enrollment.completedLessons.length
                  : 0;
                const pct =
                  totalLessons > 0
                    ? Math.min(100, Math.round((doneCount / totalLessons) * 100))
                    : 0;

                return (
                  <button
                    key={enrollment._id}
                    type="button"
                    onClick={() => setSelectedEnrollmentId(enrollment._id)}
                    className={`w-full text-left rounded-xl border p-4 transition cursor-pointer ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-semibold text-indigo-600">
                      {course?.category || "Course"}
                    </p>
                    <h2 className="mt-0.5 font-bold text-slate-900 line-clamp-1">
                      {course?.title || "Untitled Course"}
                    </h2>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                      <span>
                        {doneCount}/{totalLessons} lessons
                      </span>
                      <span className="font-semibold text-slate-900">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Course Lesson Checklist */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              {activeEnrollment ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {activeCourse?.title || "Course"}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Progress: {computedPercent}% ({completedLessons.length}/
                        {lessons.length} lessons completed)
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {activeCourseId ? (
                        <>
                          <Link
                            to={`/student/courses/${activeCourseId}/player`}
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                          >
                            Open Player
                          </Link>
                          <Link
                            to={`/courses/${activeCourseId}`}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Course Details
                          </Link>
                        </>
                      ) : null}
                      <button
                        type="button"
                        disabled={isLoading || !activeCourseId}
                        onClick={handleUnenroll}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                      >
                        Unenroll
                      </button>
                    </div>
                  </div>

                  {lessonsLoading && lessons.length === 0 ? (
                    <p className="text-sm text-slate-500">Loading lessons...</p>
                  ) : lessons.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No lessons added to this course yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {lessons.map((lesson, idx) => {
                        const lessonKey = String(lesson._id || idx);
                        const isDone = completedLessons.includes(lessonKey);

                        return (
                          <li
                            key={lessonKey}
                            className="flex items-center justify-between gap-4 py-3.5"
                          >
                            <label className="flex items-start gap-3 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isDone}
                                disabled={!lesson._id || isLoading}
                                onChange={() => handleToggleLesson(lesson._id)}
                                className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                              />
                              <div>
                                <p
                                  className={`text-sm font-medium ${
                                    isDone
                                      ? "line-through text-slate-400"
                                      : "text-slate-900"
                                  }`}
                                >
                                  {lesson.order ?? idx + 1}. {lesson.title}
                                </p>
                                {lesson.description ? (
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    {lesson.description}
                                  </p>
                                ) : null}
                              </div>
                            </label>

                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                isDone
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {isDone ? "Completed" : "Pending"}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyLearning;