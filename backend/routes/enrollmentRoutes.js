const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {  authorize  } = require('../middleware/roleMiddleware')
const {
  enrollInCourse,
  getMyEnrollments,
  toggleLessonComplete,
  checkEnrollment,
  unenrollCourse,
} = require('../controllers/enrollmentController');

router.use(protect, authorize('student'));

router.get('/my', getMyEnrollments);  
router.get('/check/:courseId',checkEnrollment);
router.post('/:courseId', enrollInCourse);
router.patch('/:courseId/lessons/:lessonId/toggle', toggleLessonComplete);
router.delete('/:courseId', unenrollCourse);
  
module.exports = router;