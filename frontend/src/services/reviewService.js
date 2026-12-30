import api from "./api";

const reviewService = {
  getReviewsByCourse: async (courseId) => {
    const res = await api.get(`/reviews/course/${courseId}`);
    return res.data;
  },

  createReview: async (courseId, payload) => {
    const res = await api.post(`/reviews/course/${courseId}`, payload);
    return res.data;
  },

  updateReview: async (reviewId, payload) => {
    const res = await api.put(`/reviews/${reviewId}`, payload);
    return res.data;
  },

  deleteReview: async (reviewId) => {
    const res = await api.delete(`/reviews/${reviewId}`);
    return res.data;
  },
};

export default reviewService;