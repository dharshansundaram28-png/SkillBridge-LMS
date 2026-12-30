import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCourseError,
  fetchApprovedCourses,
} from "../../store/courseSlice";
import CourseCard from "../../components/CourseCard";

const Courses = () => {

const DEFAULT_CATEGORIES = [
  "Web Development",
  "Data Science",
  "Mobile Development",
  "Game Development",
  "Cloud Computing",
  "Cybersecurity",
  "Artificial Intelligence",
  "Machine Learning",
  "DevOps",
  "System Design",
  "Database Systems"
]

  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.courses);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("latest");

  useEffect(() => {
    dispatch(fetchApprovedCourses());
    return () => {
      dispatch(clearCourseError());
    };
  }, [dispatch]);

  const courses = useMemo(
    () => (Array.isArray(items) ? items : []),
    [items]
  );

const categories = useMemo(() => {
  const unique = new Set(DEFAULT_CATEGORIES);
  for (const course of courses) {
    const cat = course?.category?.trim();
    if (cat) unique.add(cat);
  }
  return Array.from(unique);
}, [courses]);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = courses.filter((course) => {
      const matchesCategory =
        category === "all" ||
        course.category?.toLowerCase() === category.toLowerCase();

      const matchesSearch =
        !query ||
        course.title?.toLowerCase().includes(query) ||
        course.description?.toLowerCase().includes(query) ||
        course.category?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-low") {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    if (sortBy === "price-high") {
      return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return list;
  }, [courses, search, category, sortBy]
 );

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">All Courses</h1>
          <p className="text-sm text-slate-600 mt-1">
            Search, filter by category, and enroll in approved courses.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, topic, or category..."
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="latest">Sort: Latest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-72 rounded-xl bg-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-slate-700 font-medium">No matching courses</p>
            <p className="text-sm text-slate-500 mt-1">
              Try clearing your search or changing the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setSortBy("latest");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-500 mb-4">
              Showing {filteredCourses.length} course
              {filteredCourses.length === 1 ? "" : "s"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course._id}
                  course={course}
                  to={`/courses/${course._id}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Courses;