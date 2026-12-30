import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearCourseError, fetchApprovedCourses } from "../../store/courseSlice";
import CourseCard from "../../components/CourseCard";

const getHeroCta = (user) => {
  const role = user?.role?.toLowerCase();

  if (role === "student") {
    return { label: "Go to My Learning", to: "/student/my-learning" };
  }
  if (role === "instructor") {
    return { label: "Instructor Dashboard", to: "/instructor/dashboard" };
  }
  if (role === "admin") {
    return { label: "Admin Dashboard", to: "/admin/dashboard" };
  }

  return { label: "Get Started Free", to: "/register" };
};

const Home = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.courses);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchApprovedCourses());
    return () => {
      dispatch(clearCourseError());
    };
  }, [dispatch]);

  const featuredCourses = Array.isArray(items) ? items.slice(0, 6) : [];
  const heroCta = getHeroCta(user);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-24">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-300 bg-indigo-950/80 border border-indigo-800 px-3 py-1 rounded-full">
              SkillBridge Learning Platform
            </span>
            <h1 className="mt-5 text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
              Build job-ready skills with structured, instructor-led courses
            </h1>
            <p className="mt-4 text-slate-300 text-base sm:text-lg leading-relaxed">
              Browse approved courses, enroll in one click, track your lesson
              progress, and learn at your own pace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/courses"
                className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-medium text-sm transition-colors"
              >
                Explore Courses
              </Link>
              <Link
                to={heroCta.to}
                className="px-5 py-2.5 rounded-lg border border-slate-600 hover:bg-slate-800 font-medium text-sm transition-colors"
              >
                {heroCta.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Courses
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Recently approved courses ready for enrollment.
            </p>
          </div>
          <Link
            to="/courses"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-72 rounded-xl bg-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        ) : featuredCourses.length === 0 ? (
          <div className="p-8 rounded-xl bg-white border border-slate-200 text-center text-slate-600 text-sm">
            No approved courses available yet. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                to={`/courses/${course._id}`}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;