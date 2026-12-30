const express = require("express");
const router = express.Router();

const {
  createLesson,
  getLessonsByCourse,
  updateLesson,
  deleteLesson,
} = require("../controllers/lessonController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const videoUploadMiddleware = require("../middleware/vedioUploadMiddleware");

// Public / enrolled course lesson list (controller can also check access if needed)
router.get("/course/:courseId", getLessonsByCourse);

// Instructor / Admin lesson management
router.post(
  "/course/:courseId",
  protect,
  authorize("instructor", "admin"),
  videoUploadMiddleware,
  createLesson
);

router.put(
  "/:lessonId",
  protect,
  authorize("instructor", "admin"),
  videoUploadMiddleware,
  updateLesson
);

router.delete(
  "/:lessonId",
  protect,
  authorize("instructor", "admin"),
  deleteLesson
);

module.exports = router;