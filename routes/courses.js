const express = require('express');
const Course = require('../models/Course');
const User = require('../models/User');
const Video = require('../models/Video');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all courses (public)
router.get('/', async (req, res) => {
  try {
    const { category, level, search, page = 1, limit = 12 } = req.query;
    
    let query = { isActive: true };
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$text = { $search: search };
    }

    const courses = await Course.find(query)
      .populate('instructor', 'name')
      .select('-videos')
      .sort({ 'rating.average': -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Course.countDocuments(query);

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Courses fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single course details
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name')
      .populate({
        path: 'videos',
        select: 'title description duration order thumbnail isPreview',
        options: { sort: { order: 1 } }
      });

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json(course);
  } catch (error) {
    console.error('Course details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get enrolled courses for user
router.get('/user/enrolled', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate({
        path: 'enrolledCourses.courseId',
        select: 'title description thumbnail duration videos',
        populate: {
          path: 'videos',
          select: 'title duration order'
        }
      });

    const enrolledCourses = user.enrolledCourses.map(enrollment => {
      const course = enrollment.courseId;
      const totalVideos = course.videos.length;
      const completedVideos = enrollment.completedVideos.length;
      const progress = totalVideos > 0 ? (completedVideos / totalVideos) * 100 : 0;

      return {
        ...course.toObject(),
        enrolledAt: enrollment.enrolledAt,
        progress: Math.round(progress),
        completedVideos: enrollment.completedVideos
      };
    });

    res.json(enrolledCourses);
  } catch (error) {
    console.error('Enrolled courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if user has access to course
router.get('/:id/access', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const hasAccess = user.enrolledCourses.some(
      enrollment => enrollment.courseId.toString() === req.params.id
    );

    res.json({ hasAccess });
  } catch (error) {
    console.error('Access check error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course videos (only for enrolled users)
router.get('/:id/videos', auth, async (req, res) => {
  try {
    // Check if user has access
    const user = await User.findById(req.userId);
    const hasAccess = user.enrolledCourses.some(
      enrollment => enrollment.courseId.toString() === req.params.id
    );

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied. Please purchase the course.' });
    }

    const videos = await Video.find({ courseId: req.params.id, isActive: true })
      .select('title description duration order thumbnail streamingUrl')
      .sort({ order: 1 });

    res.json(videos);
  } catch (error) {
    console.error('Course videos error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark video as completed
router.post('/:courseId/videos/:videoId/complete', auth, async (req, res) => {
  try {
    const { courseId, videoId } = req.params;
    
    const user = await User.findById(req.userId);
    const enrollment = user.enrolledCourses.find(
      e => e.courseId.toString() === courseId
    );

    if (!enrollment) {
      return res.status(403).json({ message: 'Not enrolled in this course' });
    }

    if (!enrollment.completedVideos.includes(videoId)) {
      enrollment.completedVideos.push(videoId);
      await user.save();
    }

    res.json({ message: 'Video marked as completed' });
  } catch (error) {
    console.error('Video completion error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;