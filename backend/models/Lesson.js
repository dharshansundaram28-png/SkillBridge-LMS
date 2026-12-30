const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Lesson title is required"],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    order: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    duration: {
      type: Number, // seconds or minutes (keep consistent across UI)
      min: 0,
      default: 0,
    },
    video: {
      url: {
        type: String,
        required: [true, "Video URL is required"],
      },
      publicId: {
        type: String,
        required: [true, "Video publicId is required"],
      },
    },
    isFreePreview: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

lessonSchema.index({ course: 1, order: 1 });

module.exports = mongoose.model("Lesson", lessonSchema);