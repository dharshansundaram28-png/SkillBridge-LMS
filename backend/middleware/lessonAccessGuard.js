const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const lessonAccessGuard = async (req, res, next) => {
  try {
    const courseId = req.params.courseId || req.params.id;
    const course = await Course.findById(courseId).select("instructor");

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (
      req.user.role === "admin" ||
      String(course.instructor) === String(req.user._id)
    ) {
      return next();
    }

    const enrolled = await Enrollment.exists({
      student: req.user._id,
      course: course._id,
    });

    if (!enrolled) {
      return res
        .status(403)
        .json({ message: "Enroll in this course to access lessons" });
    }

    return next();
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Access check failed", error: err.message });
  }
};

module.exports = lessonAccessGuard;