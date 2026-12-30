import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import lessonService from "../../services/lessonService";
import Loader from "../../components/Loader";

const initialForm = {
  title: "",
  description: "",
  order: 1,
  duration: "",
  isFreePreview: false,
};

const ManageLessons = () => {
  const { id: courseId } = useParams();

  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(initialForm);
  const [videoFile, setVideoFile] = useState(null);
  const [editingLessonId, setEditingLessonId] = useState(null);

  const loadLessons = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await lessonService.getLessonsByCourse(courseId);
      const list = Array.isArray(data) ? data : data?.lessons || [];
      setLessons(list);
      if (!editingLessonId) {
        setForm((prev) => ({ ...prev, order: list.length + 1 }));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load lessons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      loadLessons();
    }
  }, [courseId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm({
      ...initialForm,
      order: lessons.length + 1,
    });
    setVideoFile(null);
    setEditingLessonId(null);
    const fileInput = document.getElementById("lesson-video-input");
    if (fileInput) fileInput.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Lesson title is required.");
      return;
    }

    if (!editingLessonId && !videoFile) {
      setError("Please select a video file to upload for this lesson.");
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("order", Number(form.order) || 1);
      if (form.duration !== "") {
        formData.append("duration", Number(form.duration) || 0);
      }
      formData.append("isFreePreview", String(form.isFreePreview));
      if (videoFile) {
        formData.append("video", videoFile);
      }

      if (editingLessonId) {
        await lessonService.updateLesson(editingLessonId, formData);
        setSuccess("Lesson updated successfully.");
      } else {
        await lessonService.createLesson(courseId, formData);
        setSuccess("Lesson uploaded successfully.");
      }

      resetForm();
      await loadLessons();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (editingLessonId
            ? "Failed to update lesson."
            : "Failed to upload lesson.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (lesson) => {
    setEditingLessonId(lesson._id);
    setForm({
      title: lesson.title || "",
      description: lesson.description || "",
      order: lesson.order ?? 1,
      duration: lesson.duration ?? "",
      isFreePreview: Boolean(lesson.isFreePreview),
    });
    setVideoFile(null);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (lessonId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lesson?"
    );
    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      await lessonService.deleteLesson(lessonId);
      setSuccess("Lesson deleted.");
      if (editingLessonId === lessonId) {
        resetForm();
      }
      await loadLessons();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete lesson.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/instructor/courses"
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              ← Back to My Courses
            </Link>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              Manage Lessons
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Upload course videos to Cloudinary, reorder lessons, and toggle
              free previews.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Create / Edit Lesson Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingLessonId ? "Edit Lesson" : "Add New Lesson"}
            </h2>
            {editingLessonId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Lesson Title *
              </label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Introduction to React Hooks"
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                placeholder="Brief summary of what this lesson covers..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Lesson Order
              </label>
              <input
                type="number"
                name="order"
                min={1}
                value={form.order}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                name="duration"
                min={0}
                value={form.duration}
                onChange={handleChange}
                placeholder="e.g. 12"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Lesson Video {editingLessonId ? "(optional to replace)" : "*"}
              </label>
              <input
                id="lesson-video-input"
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
              />
              {videoFile && (
                <p className="mt-1 text-xs text-slate-500">
                  Selected: {videoFile.name}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFreePreview"
                  checked={form.isFreePreview}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Allow as Free Preview (visible before enrollment)
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? editingLessonId
                ? "Updating Lesson..."
                : "Uploading Video..."
              : editingLessonId
              ? "Update Lesson"
              : "Add Lesson"}
          </button>
        </form>

        {/* Lessons List */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            Course Lessons ({lessons.length})
          </h2>

          {loading ? (
            <Loader label="Loading lessons..." />
          ) : lessons.length === 0 ? (
            <p className="text-sm text-slate-500">
              No lessons uploaded yet. Use the form above to add your first
              video lesson.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lessons.map((lesson, idx) => (
                <li
                  key={lesson._id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {lesson.order ?? idx + 1}. {lesson.title}
                      </span>
                      {lesson.isFreePreview && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                          Free Preview
                        </span>
                      )}
                    </div>
                    {lesson.description && (
                      <p className="text-xs text-slate-500">
                        {lesson.description}
                      </p>
                    )}
                    <p className="text-xs text-slate-400">
                      {lesson.duration ? `${lesson.duration} min • ` : ""}
                      {lesson.video?.url ? "Video uploaded" : "No video"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(lesson)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(lesson._id)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageLessons;