const Enrollment = require("../models/Enrollment");
const Lesson = require("../models/Lesson");

const calculateProgressPercent = (completedCount, totalLessons) => {
  if (!totalLessons || totalLessons <= 0) return 0;
  return Math.min(100, Math.round((completedCount / totalLessons) * 100));
};

// GET /api/progress/:courseId
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user._id;

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });

    if (!enrollment) {
      return res
        .status(404)
        .json({ success: false, message: "Enrollment not found for this course" });
    }

    const totalLessons = await Lesson.countDocuments({ course: courseId });
    const completedIds = (enrollment.completedLessons || []).map((id) =>
      id.toString()
    );
    const progressPercent = calculateProgressPercent(
      completedIds.length,
      totalLessons
    );

    return res.status(200).json({
      success: true,
      progress: {
        courseId,
        completedLessons: completedIds,
        completedCount: completedIds.length,
        totalLessons,
        progressPercent,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch progress",
    });
  }
};

// POST /api/progress/:courseId/lessons/:lessonId/complete
const markLessonComplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const studentId = req.user._id;

    const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
    if (!lesson) {
      return res
        .status(404)
        .json({ success: false, message: "Lesson not found in this course" });
    }

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });

    if (!enrollment) {
      return res
        .status(403)
        .json({ success: false, message: "Enroll in the course first" });
    }

    const alreadyCompleted = (enrollment.completedLessons || []).some(
      (id) => id.toString() === lessonId.toString()
    );

    if (!alreadyCompleted) {
      enrollment.completedLessons.push(lesson._id);
    }

    const totalLessons = await Lesson.countDocuments({ course: courseId });
    enrollment.progressPercent = calculateProgressPercent(
      enrollment.completedLessons.length,
      totalLessons
    );

    await enrollment.save();

    return res.status(200).json({
      success: true,
      progress: {
        courseId,
        completedLessons: enrollment.completedLessons.map((id) => id.toString()),
        completedCount: enrollment.completedLessons.length,
        totalLessons,
        progressPercent: enrollment.progressPercent,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update lesson progress",
    });
  }
};

// DELETE /api/progress/:courseId/lessons/:lessonId/complete
const unmarkLessonComplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const studentId = req.user._id;

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });

    if (!enrollment) {
      return res
        .status(404)
        .json({ success: false, message: "Enrollment not found for this course" });
    }

    enrollment.completedLessons = (enrollment.completedLessons || []).filter(
      (id) => id.toString() !== lessonId.toString()
    );

    const totalLessons = await Lesson.countDocuments({ course: courseId });
    enrollment.progressPercent = calculateProgressPercent(
      enrollment.completedLessons.length,
      totalLessons
    );

    await enrollment.save();

    return res.status(200).json({
      success: true,
      progress: {
        courseId,
        completedLessons: enrollment.completedLessons.map((id) => id.toString()),
        completedCount: enrollment.completedLessons.length,
        totalLessons,
        progressPercent: enrollment.progressPercent,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to unmark lesson progress",
    });
  }
};

module.exports = {
  getCourseProgress,
  markLessonComplete,
  unmarkLessonComplete,
};