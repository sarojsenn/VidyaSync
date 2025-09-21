const mongoose = require('mongoose');

/**
 * UserInteraction schema to track user activities
 */
const userInteractionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'userModel'
  },
  userModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher']
  },
  actionType: {
    type: String,
    required: true,
    enum: ['login', 'logout', 'register', 'verify', 'attendance_marked', 'password_changed', 'profile_updated', 'other']
  },
  actionDetails: {
    type: String,
    default: ''
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['success', 'failed', 'pending'],
    default: 'success'
  }
}, {
  timestamps: true
});

// Index for efficient querying
userInteractionSchema.index({ userId: 1, timestamp: -1 });
userInteractionSchema.index({ actionType: 1 });

// Static method to log user interaction
userInteractionSchema.statics.logInteraction = async function(data) {
  try {
    return await this.create(data);
  } catch (error) {
    console.error('Error logging user interaction:', error);
    // Non-blocking error handling - we don't want to disrupt the main flow if logging fails
    return null;
  }
};

// Static method to get user activity history
userInteractionSchema.statics.getUserHistory = async function(userId, userModel, limit = 10) {
  return await this.find({ userId, userModel })
    .sort({ timestamp: -1 })
    .limit(limit);
};

// Explicitly specify 'user_interactions' as the collection name
const UserInteraction = mongoose.model('UserInteraction', userInteractionSchema, 'user_interactions');

module.exports = UserInteraction;