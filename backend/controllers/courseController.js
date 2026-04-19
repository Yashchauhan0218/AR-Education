const Course = require('../models/Course');
const User = require('../models/User');

const getCourses = async (req, res) => {
    try {
        const courses = await Course.find({});
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const addCourse = async (req, res) => {
    try {
        const { title, description, category, modelUrl } = req.body;
        const course = await Course.create({ title, description, category, modelUrl });
        res.status(201).json(course);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (course) {
            await Course.deleteOne({ _id: course._id });
            // Clean up from users' bookmarks
            await User.updateMany({}, { $pull: { bookmarkedCourses: course._id } });
            res.json({ message: 'Course removed' });
        } else {
            res.status(404).json({ message: 'Course not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @route POST /api/courses/:id/bookmark
const toggleBookmark = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const courseId = req.params.id;

        const isBookmarked = user.bookmarkedCourses.includes(courseId);

        if (isBookmarked) {
            user.bookmarkedCourses = user.bookmarkedCourses.filter(id => id.toString() !== courseId);
        } else {
            user.bookmarkedCourses.push(courseId);
        }

        await user.save();
        res.json({ bookmarkedCourses: user.bookmarkedCourses });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// @route GET /api/courses/bookmarks
const getBookmarkedCourses = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('bookmarkedCourses');
        res.json(user.bookmarkedCourses);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Helper for resetting to sample DB state
const preloadSampleData = async (req, res) => {
    try {
        await Course.deleteMany({});
        await User.updateMany({}, { bookmarkedCourses: [] });

        const sampleCourses = [
            {
                title: 'Engineering: Antique Camera',
                description: 'Study the optical mechanisms and intricate materials of a vintage analog camera.',
                category: 'Physics',
                modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/AntiqueCamera/glTF-Binary/AntiqueCamera.glb'
            },
            {
                title: 'Biology: Fish Anatomy',
                description: 'Anatomical model of the barramundi fish for biological study.',
                category: 'Biology',
                modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BarramundiFish/glTF-Binary/BarramundiFish.glb'
            },
            {
                title: 'Mechanical Motion',
                description: 'Understand basic physics and animation with this mechanical box.',
                category: 'Physics',
                modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BoxAnimated/glTF-Binary/BoxAnimated.glb'
            },
            {
                title: 'Botany: Avocado',
                description: 'Examine the internal and external structure of a fruit.',
                category: 'Biology',
                modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Avocado/glTF-Binary/Avocado.glb'
            },
            {
                title: 'Antique Lantern',
                description: 'Study light interaction and material surfaces on an antique object.',
                category: 'Physics',
                modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Lantern/glTF-Binary/Lantern.glb'
            },
            {
                title: 'Expressive Robotics',
                description: 'Observe complex robotic joints and facial expressions.',
                category: 'Physics',
                modelUrl: 'https://modelviewer.dev/shared-assets/models/RobotExpressive.glb'
            }
        ];

        const inserted = await Course.insertMany(sampleCourses);
        res.status(201).json({ message: 'Preloaded sample data', count: inserted.length });
    } catch (error) {
        res.status(500).json({ message: 'Server error loading sample data', error: error.message });
    }
};

module.exports = { getCourses, addCourse, deleteCourse, toggleBookmark, getBookmarkedCourses, preloadSampleData };
