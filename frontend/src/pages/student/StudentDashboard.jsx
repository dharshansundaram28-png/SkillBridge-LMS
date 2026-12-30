import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyEnrollments,
  resetEnrollmentState,
} from "../../store/enrollmentSlice";
import lessonService from "../../services/lessonService";

const getCourseId = (enrollment) =>
  typeof enrollment?.course === "object"
    ? enrollment.course?._id
    : enrollment?.course;

const StudentDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth || {});
  const { enrollments, isLoading, isError, message } = useSelector(
    (state) => state.enrollment
  );

  const [lessonCounts, setLessonCounts] = useState({});

  useEffect(() => {
    dispatch(fetchMyEnrollments());
    return () => {
      dispatch(resetEnrollmentState());
    };
  }, [dispatch]);

  useEffect(() => {
    const courseIds = [
      ...new Set(enrollments.map(getCourseId).filter(Boolean).map(String)),
    ];

    if (courseIds.length === 0) return;

    let active = true;

    const loadCounts = async () => {
      const entries = await Promise.all(
        courseIds.map(async (courseId) => {
          try {
            const data = await lessonService.getLessonsByCourse(courseId);
            const list = Array.isArray(data)
              ? data
              : data?.lessons || data?.data || [];
            return [courseId, list.length];
          } catch {
            return [courseId, null];
          }
        })
      );

      if (!active) return;

      setLessonCounts((prev) => {
        const next = { ...prev };
        for (const [courseId, count] of entries) {
          if (typeof count === "number") {
            next[courseId] = count;
          }
        }
        return next;
      });
    };

    loadCounts();
    return () => {
      active = false;
    };
  }, [enrollments]);

  const getTotalLessons = (enrollment) => {
    const courseId = getCourseId(enrollment);
    if (courseId && typeof lessonCounts[String(courseId)] === "number") {
      return lessonCounts[String(courseId)];
    }
    const course =
      typeof enrollment?.course === "object" ? enrollment.course : null;
    if (typeof course?.totalLessons === "number") return course.totalLessons;
    if (Array.isArray(course?.lessons)) return course.lessons.length;
    return 0;
  };

  const totalEnrolled = enrollments.length;
  const totalCompletedLessons = enrollments.reduce(
    (sum, item) =>
      sum +
      (Array.isArray(item.completedLessons) ? item.completedLessons.length : 0),
    0
  );
  const completedCourses = enrollments.filter((item) => {
    const total = getTotalLessons(item);
    const done = Array.isArray(item.completedLessons)
      ? item.completedLessons.length
      : 0;
    return total > 0 && done >= total;
  }).length;

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Student Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Welcome back{user?.name ? `, ${user.name}` : ""}. Continue your
              learning journey.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/student/my-learning"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              My Learning
            </Link>
            <Link
              to="/courses"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Explore Courses
            </Link>
          </div>
        </div>

        {isError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {message || "Failed to load dashboard stats"}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Enrolled Courses
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              {isLoading ? "..." : totalEnrolled}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-indigo-700">
              Completed Lessons
            </p>
            <p className="mt-1 text-3xl font-bold text-indigo-700">
              {isLoading ? "..." : totalCompletedLessons}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-emerald-700">
              Completed Courses
            </p>
            <p className="mt-1 text-3xl font-bold text-emerald-700">
              {isLoading ? "..." : completedCourses}
            </p>
          </div>
        </div>

        {/* Recent Enrollments */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Recent Enrollments
            </h2>
            <Link
              to="/student/my-learning"
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              Open workspace →
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <p className="text-sm text-slate-500">
              You have not enrolled in any courses yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrollments.slice(0, 4).map((enrollment) => {
                const course =
                  typeof enrollment.course === "object"
                    ? enrollment.course
                    : {};
                const courseId = getCourseId(enrollment);
                const totalLessons = getTotalLessons(enrollment);
                const done = Array.isArray(enrollment.completedLessons)
                  ? enrollment.completedLessons.length
                  : 0;
                const pct =
                  totalLessons > 0
                    ? Math.min(100, Math.round((done / totalLessons) * 100))
                    : 0;

                return (
                  <div
                    key={enrollment._id}
                    className="rounded-xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-indigo-600">
                          {course?.category || "Course"}
                        </p>
                        <h3 className="font-bold text-slate-900">
                          {course?.title || "Untitled Course"}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold text-slate-700">
                        {pct}%
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {totalLessons > 0
                          ? `${done}/${totalLessons} lessons completed`
                          : "0 lessons completed"}
                      </span>
                      <Link
                        to={
                          courseId
                            ? `/student/courses/${courseId}/player`
                            : "/student/my-learning"
                        }
                        className="font-semibold text-indigo-600 hover:underline"
                      >
                        Resume →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;