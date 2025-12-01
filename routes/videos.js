const express = require('express');
const Video = require('../models/Video');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get secure video streaming URL
router.get('/:id/stream', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Check if user has access to the course
    const user = await User.findById(req.userId);
    const hasAccess = user.enrolledCourses.some(
      enrollment => enrollment.courseId.toString() === video.courseId.toString()
    );

    if (!hasAccess && !video.isPreview) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Generate time-limited streaming URL (expires in 1 hour)
    const streamingToken = generateStreamingToken(video._id, req.userId);
    const secureUrl = `${video.streamingUrl}?token=${streamingToken}&expires=${Date.now() + 3600000}`;

    res.json({
      streamingUrl: secureUrl,
      title: video.title,
      description: video.description,
      duration: video.duration
    });
  } catch (error) {
    console.error('Video streaming error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Track video watch progress
router.post('/:id/progress', auth, async (req, res) => {
  try {
    const { timeWatched, completed } = req.body;
    const videoId = req.params.id;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // Find or create watch progress entry
    let watchEntry = video.watchTime.find(
      entry => entry.userId.toString() === req.userId
    );

    if (watchEntry) {
      watchEntry.timeWatched = timeWatched;
      watchEntry.completed = completed;
      watchEntry.lastWatchedAt = new Date();
    } else {
      video.watchTime.push({
        userId: req.userId,
        timeWatched,
        completed,
        lastWatchedAt: new Date()
      });
    }

    await video.save();

    res.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Progress tracking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get video watch progress
router.get('/:id/progress', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    const watchEntry = video.watchTime.find(
      entry => entry.userId.toString() === req.userId
    );

    res.json({
      timeWatched: watchEntry ? watchEntry.timeWatched : 0,
      completed: watchEntry ? watchEntry.completed : false,
      duration: video.duration
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Anti-piracy: Validate streaming token
router.get('/validate-token/:token', (req, res) => {
  try {
    const { token } = req.params;
    const { expires, videoId, userId } = parseStreamingToken(token);

    if (Date.now() > expires) {
      return res.status(401).json({ message: 'Token expired' });
    }

    res.json({ valid: true });
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Helper function to generate streaming token
function generateStreamingToken(videoId, userId) {
  const payload = {
    videoId: videoId.toString(),
    userId: userId.toString(),
    timestamp: Date.now()
  };
  
  // In production, use proper JWT or encryption
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

// Helper function to parse streaming token
function parseStreamingToken(token) {
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());
    return {
      videoId: payload.videoId,
      userId: payload.userId,
      expires: payload.timestamp + 3600000 // 1 hour
    };
  } catch (error) {
    throw new Error('Invalid token');
  }
}

module.exports = router;