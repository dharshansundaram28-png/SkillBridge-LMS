const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// POST /api/enrollments/:courseId
const enrollInCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const existing = await Enrollment.findOne({
      student: req.user._id,
      course: course._id,
    });
    if (existing) {
      return res.status(400).json({ message: "Already enrolled in this course" });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: course._id,
    });

    return res.status(201).json({ enrollment });
  } catch (err) {
    return res.status(500).json({ message: "Enrollment failed", error: err.message });
  }
};

// GET /api/enrollments/my
const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate("course", "title thumbnail price category lessons instructor")
      .sort({ createdAt: -1 });

    return res.json({ enrollments });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch enrollments", error: err.message });
  }
};

// GET /api/enrollments/check/:courseId
const checkEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });

    return res.json({ enrolled: Boolean(enrollment), enrollment });
  } catch (err) {
    return res.status(500).json({ message: "Failed to check enrollment", error: err.message });
  }
};

// DELETE /api/enrollments/:courseId
const unenrollCourse = async (req, res) => {
  try {
    const deleted = await Enrollment.findOneAndDelete({
      student: req.user._id,
      course: req.params.courseId,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    return res.json({
      message: "Unenrolled successfully",
      courseId: req.params.courseId,
      enrollmentId: deleted._id,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Failed to unenroll", error: err.message });
  }
};

// PATCH /api/enrollments/:courseId/lessons/:lessonId/toggle
const toggleLessonComplete = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
    });
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    const lessonId = req.params.lessonId;
    const completed = enrollment.completedLessons || [];
    const exists = completed.some((id) => String(id) === String(lessonId));

    enrollment.completedLessons = exists
      ? completed.filter((id) => String(id) !== String(lessonId))
      : [...completed, lessonId];

    await enrollment.save();
    return res.json({ enrollment });
  } catch (err) {
    return res.status(500).json({ message: "Failed to toggle lesson", error: err.message });
  }
};

module.exports = {
  enrollInCourse,
  getMyEnrollments,
  checkEnrollment,
  unenrollCourse,
  toggleLessonComplete,
};