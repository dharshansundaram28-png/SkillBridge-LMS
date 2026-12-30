import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Public pages
import Home from "../pages/public/Home";
import Courses from "../pages/public/Courses";
import Unauthorized from "../pages/public/Unauthorized";
import CourseDetails from "../pages/student/CourseDetails";

// Auth pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// Student pages
import StudentDashboard from "../pages/student/StudentDashboard";
import MyLearning from "../pages/student/MyLearning";
import CoursePlayer from "../pages/student/CoursePlayer";

// Instructor pages
import InstructorDashboard from "../pages/instructor/InstructorDashboard";
import MyCourses from "../pages/instructor/MyCourses";
import CreateCourse from "../pages/instructor/CreateCourse";
import EditCourse from "../pages/instructor/EditCourse";
import ManageLessons from "../pages/instructor/ManageLessons";

// Admin pages
import AdminDashboard from "../pages/admin/AdminDashboard";

const AppRoutes = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetails />} />

          {/* Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-learning"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <MyLearning />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses/:id/player"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <CoursePlayer />
              </ProtectedRoute>
            }
          />

          {/* Instructor routes */}
          <Route
            path="/instructor/dashboard"
            element={
              <ProtectedRoute allowedRoles={["instructor"]}>
                <InstructorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/courses"
            element={
              <ProtectedRoute allowedRoles={["instructor"]}>
                <MyCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/courses/new"
            element={
              <ProtectedRoute allowedRoles={["instructor"]}>
                <CreateCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/courses/:id/edit"
            element={
              <ProtectedRoute allowedRoles={["instructor"]}>
                <EditCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/courses/:id/lessons"
            element={
              <ProtectedRoute allowedRoles={["instructor"]}>
                <ManageLessons />
              </ProtectedRoute>
            }
          />

          {/* Admin route */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Unauthorized & fallback */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default AppRoutes;