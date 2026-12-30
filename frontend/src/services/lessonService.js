import api from "./api";

const lessonService = {
  // Public / course lesson list
  getLessonsByCourse: async (courseId) => {
    const res = await api.get(`/lessons/course/${courseId}`);
    return res.data;
  },

  // Instructor / Admin -> create lesson with FormData (video, title, description, order, duration, isFreePreview)
  createLesson: async (courseId, formData) => {
    const res = await api.post(`/lessons/course/${courseId}`, formData);
    return res.data;
  },

  // Instructor / Admin -> update lesson (FormData or JSON)
  updateLesson: async (lessonId, payload) => {
    const res = await api.put(`/lessons/${lessonId}`, payload);
    return res.data;
  },

  // Instructor / Admin -> delete lesson
  deleteLesson: async (lessonId) => {
    const res = await api.delete(`/lessons/${lessonId}`);
    return res.data;
  },
};

export default lessonService;