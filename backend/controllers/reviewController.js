const Review = require("../models/Review");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// GET /api/reviews/course/:courseId
const getReviewsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const courseExists = await Course.exists({ _id: courseId });
    if (!courseExists) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }

    const reviews = await Review.find({ course: courseId })
      .populate("student", "name")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
              totalReviews
            ).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,
      averageRating,
      totalReviews,
      reviews,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch reviews",
    });
  }
};

// POST /api/reviews/course/:courseId
const createReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user._id;
    const { rating, comment } = req.body;

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a number between 1 and 5",
      });
    }

    const isEnrolled = await Enrollment.exists({
      student: studentId,
      course: courseId,
    });
    if (!isEnrolled) {
      return res.status(403).json({
        success: false,
        message: "You must be enrolled in this course to submit a review",
      });
    }

    const review = await Review.create({
      course: courseId,
      student: studentId,
      rating: numericRating,
      comment: (comment || "").trim(),
    });

    const populatedReview = await review.populate("student", "name");

    return res.status(201).json({
      success: true,
      review: populatedReview,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this course",
      });
    }
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to create review",
    });
  }
};

// PUT /api/reviews/:reviewId
const updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) {
      return res
        .status(404)
        .json({ success: false, message: "Review not found" });
    }

    if (review.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to edit this review",
      });
    }

    const { rating, comment } = req.body;
    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (!numericRating || numericRating < 1 || numericRating > 5) {
        return res.status(400).json({
          success: false,
          message: "Rating must be a number between 1 and 5",
        });
      }
      review.rating = numericRating;
    }

    if (comment !== undefined) {
      review.comment = comment.trim();
    }

    await review.save();
    const populatedReview = await review.populate("student", "name");

    return res.status(200).json({
      success: true,
      review: populatedReview,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update review",
    });
  }
};

// DELETE /api/reviews/:reviewId
const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) {
      return res
        .status(404)
        .json({ success: false, message: "Review not found" });
    }

    const isOwner = review.student.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this review",
      });
    }

    await review.deleteOne();
    return res.status(200).json({ success: true, message: "Review deleted" });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete review",
    });
  }
};

module.exports = {
  getReviewsByCourse,
  createReview,
  updateReview,
  deleteReview,
};