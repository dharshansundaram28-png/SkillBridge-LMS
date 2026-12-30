const express = require("express");
const router = express.Router();

const {
  getCourseProgress,
  markLessonComplete,
  unmarkLessonComplete,
} = require("../controllers/progressController");

const { protect } = require("../middleware/authMiddleware");

router.get("/:courseId", protect, getCourseProgress);
router.post(
  "/:courseId/lessons/:lessonId/complete",
  protect,
  markLessonComplete
);
router.delete(
  "/:courseId/lessons/:lessonId/complete",
  protect,
  unmarkLessonComplete
);

module.exports = router;