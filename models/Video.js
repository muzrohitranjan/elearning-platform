const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  videoUrl: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in seconds
    required: true
  },
  order: {
    type: Number,
    required: true
  },
  thumbnail: {
    type: String,
    required: true
  },
  isPreview: {
    type: Boolean,
    default: false
  },
  // Security features to prevent download
  streamingUrl: {
    type: String,
    required: true
  },
  hlsPlaylist: {
    type: String // For adaptive streaming
  },
  watchTime: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timeWatched: {
      type: Number,
      default: 0
    },
    completed: {
      type: Boolean,
      default: false
    },
    lastWatchedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
videoSchema.index({ courseId: 1, order: 1 });
videoSchema.index({ 'watchTime.userId': 1 });

module.exports = mongoose.model('Video', videoSchema);