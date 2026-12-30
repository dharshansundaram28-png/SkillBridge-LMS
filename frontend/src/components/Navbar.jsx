import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser, resetAuthStatus } from "../store/authSlice";

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth || {});

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(resetAuthStatus());
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "text-indigo-600 font-semibold"
      : "text-slate-700 hover:text-indigo-600 transition-colors";

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2"
        >
          <span>SkillBridge</span>
        </Link>

        <div className="flex items-center gap-5 text-sm">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/courses" className={navLinkClass}>
            Courses
          </NavLink>

          {user?.role === "student" && (
            <>
              <NavLink to="/student/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/student/my-learning" className={navLinkClass}>
                My Learning
              </NavLink>
            </>
          )}

          {user?.role === "instructor" && (
            <>
              <NavLink to="/instructor/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/instructor/courses" className={navLinkClass}>
                My Courses
              </NavLink>
              <NavLink to="/instructor/courses/new" className={navLinkClass}>
                Create Course
              </NavLink>
            </>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin/dashboard" className={navLinkClass}>
              Admin Panel
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden sm:inline text-slate-600">
                {user.name || user.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;