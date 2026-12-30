import api from "./api";

const progressService = {
  getCourseProgress: async (courseId) => {
    const res = await api.get(`/progress/${courseId}`);
    return res.data;
  },

  markLessonComplete: async (courseId, lessonId) => {
    const res = await api.post(
      `/progress/${courseId}/lessons/${lessonId}/complete`
    );
    return res.data;
  },

  unmarkLessonComplete: async (courseId, lessonId) => {
    const res = await api.delete(
      `/progress/${courseId}/lessons/${lessonId}/complete`
    );
    return res.data;
  },
};

export default progressService;