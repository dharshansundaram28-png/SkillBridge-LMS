const express = require("express");
const router = express.Router();

const {
  getReviewsByCourse,
  createReview,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");

// Public course reviews list
router.get("/course/:courseId", getReviewsByCourse);

// Authenticated student review actions
router.post("/course/:courseId", protect, createReview);
router.put("/:reviewId", protect, updateReview);
router.delete("/:reviewId", protect, deleteReview);

module.exports = router;