import api from "./api";

const enrollInCourse = async (courseId) => {
  const response = await api.post(`/enrollments/${courseId}`);
  return response.data;
};

const getMyEnrollments = async () => {
  const response = await api.get("/enrollments/my");
  return response.data;
};

const checkEnrollment = async (courseId) => {
  const response = await api.get(`/enrollments/check/${courseId}`);
  return response.data;
};

const unenrollCourse = async (courseId) => {
  const response = await api.delete(`/enrollments/${courseId}`);
  return response.data;
}

const toggleLessonComplete = async (courseId, lessonId) => {
  const response = await api.patch(
    `/enrollments/${courseId}/lessons/${lessonId}/toggle`
  );
  return response.data;
};

const enrollmentService = {
  enrollInCourse,
  getMyEnrollments,
  checkEnrollment,
  unenrollCourse,
  toggleLessonComplete,
};

export default enrollmentService;