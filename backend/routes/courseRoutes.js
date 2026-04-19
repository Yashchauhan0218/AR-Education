const express = require('express');
const router = express.Router();
const { 
    getCourses, 
    addCourse, 
    deleteCourse, 
    toggleBookmark, 
    getBookmarkedCourses,
    preloadSampleData
} = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(getCourses)
    .post(protect, addCourse);

// Admin-only type route logic (simplified for this assignment to be public or just protect)
router.post('/preload', preloadSampleData);

router.route('/bookmarks').get(protect, getBookmarkedCourses);
router.route('/:id/bookmark').post(protect, toggleBookmark);
router.route('/:id').delete(protect, deleteCourse);

module.exports = router;
