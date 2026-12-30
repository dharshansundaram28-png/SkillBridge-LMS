import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

const Unauthorized = () => {
  const { user } = useSelector((state) => state.auth || {});

  const homeByRole = {
    admin: "/admin/dashboard",
    instructor: "/instructor/dashboard",
    student: "/student/dashboard",
  };

  const dashboardTarget = user?.role ? homeByRole[user.role] || "/" : "/login";

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
        <p className="inline-block rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700">
          403 • Access Denied
        </p>
        <h1 className="text-2xl font-bold text-slate-900">
          Unauthorized Access
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Your account role does not have permission to view this page.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={dashboardTarget}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            {user ? "Go to Dashboard" : "Login"}
          </Link>
          <Link
            to="/courses"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse Courses
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;