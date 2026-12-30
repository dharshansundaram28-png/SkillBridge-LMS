import { Link } from "react-router-dom";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <Link to="/" className="text-lg font-bold text-white">
            SkillBridge
          </Link>
          <p className="mt-2 text-slate-400 leading-relaxed">
            Structured learning paths, instructor-led courses, and progress
            tracking built for practical skill growth.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white mb-3">Explore</h3>
          <ul className="space-y-2">
            <li>
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/courses" className="hover:text-white transition-colors">
                Courses
              </Link>
            </li>
            <li>
              <Link
                to="/student/my-learning"
                className="hover:text-white transition-colors"
              >
                My Learning
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-white mb-3">Account</h3>
          <ul className="space-y-2">
            <li>
              <Link to="/login" className="hover:text-white transition-colors">
                Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-white transition-colors">
                Register
              </Link>
            </li>
            <li>
              <Link
                to="/student/dashboard"
                className="hover:text-white transition-colors"
              >
                Student Dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 px-4 sm:px-6 text-center text-xs text-slate-400">
        © {year} SkillBridge. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;