const Lesson = require("../models/Lesson");
const Course = require("../models/Course");
const cloudinary = require("../config/cloudinary"); // adjust path if your cloudinary config is in utils/


const uploadVideoBuffer = (buffer, folder = "skillbridge/lessons") =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "video",
        folder,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });

const ensureCourseOwnerOrAdmin = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) {
    return { error: { status: 404, message: "Course not found" } };
  }

  const instructorId =
    typeof course.instructor === "object"
      ? course.instructor?._id?.toString()
      : course.instructor?.toString();

  const isOwner = instructorId === user._id.toString();
  const isAdmin = user.role === "admin";

  if (!isOwner && !isAdmin) {
    return { error: { status: 403, message: "Not authorized for this course" } };
  }

  return { course };
};

// POST /api/lessons/course/:courseId
const createLesson = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { error } = await ensureCourseOwnerOrAdmin(courseId, req.user);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Lesson video file is required" });
    }

    const { title, description, order, duration, isFreePreview } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Lesson title is required" });
    }

    const uploadResult = await uploadVideoBuffer(req.file.buffer);

    const existingCount = await Lesson.countDocuments({ course: courseId });
    const parsedOrder = Number(order) > 0 ? Number(order) : existingCount + 1;

    const lesson = await Lesson.create({
      course: courseId,
      title: title.trim(),
      description: (description || "").trim(),
      order: parsedOrder,
      duration: Number(duration) || uploadResult.duration || 0,
      video: {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      },
      isFreePreview: isFreePreview === "true" || isFreePreview === true,
    });

    return res.status(201).json({ success: true, lesson });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to create lesson",
    });
  }
};

// GET /api/lessons/course/:courseId
const getLessonsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const courseExists = await Course.exists({ _id: courseId });
    if (!courseExists) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    const lessons = await Lesson.find({ course: courseId }).sort({
      order: 1,
      createdAt: 1,
    });

    return res.status(200).json({ success: true, lessons });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch lessons",
    });
  }
};

// PUT /api/lessons/:lessonId
const updateLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ success: false, message: "Lesson not found" });
    }

    const { error } = await ensureCourseOwnerOrAdmin(lesson.course, req.user);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    const { title, description, order, duration, isFreePreview } = req.body;
    if (title !== undefined) lesson.title = title.trim();
    if (description !== undefined) lesson.description = description.trim();
    if (order !== undefined && Number(order) > 0) lesson.order = Number(order);
    if (duration !== undefined) lesson.duration = Number(duration) || 0;
    if (isFreePreview !== undefined) {
      lesson.isFreePreview = isFreePreview === "true" || isFreePreview === true;
    }

    if (req.file) {
      if (lesson.video?.publicId) {
        await cloudinary.uploader.destroy(lesson.video.publicId, {
          resource_type: "video",
        });
      }
      const uploadResult = await uploadVideoBuffer(req.file.buffer);
      lesson.video = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
      if (!duration && uploadResult.duration) {
        lesson.duration = uploadResult.duration;
      }
    }

    await lesson.save();
    return res.status(200).json({ success: true, lesson });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update lesson",
    });
  }
};

// DELETE /api/lessons/:lessonId
const deleteLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ success: false, message: "Lesson not found" });
    }

    const { error } = await ensureCourseOwnerOrAdmin(lesson.course, req.user);
    if (error) {
      return res.status(error.status).json({ success: false, message: error.message });
    }

    if (lesson.video?.publicId) {
      await cloudinary.uploader.destroy(lesson.video.publicId, {
        resource_type: "video",
      });
    }

    await lesson.deleteOne();
    return res.status(200).json({ success: true, message: "Lesson deleted" });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete lesson",
    });
  }
};

module.exports = {
  createLesson,
  getLessonsByCourse,
  updateLesson,
  deleteLesson,
};