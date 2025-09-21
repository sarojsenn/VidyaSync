const UserInteraction = require('../models/UserInteraction');

/**
 * Get user activity history
 * @route GET /api/interactions/history
 * @access Private
 */
const getUserActivityHistory = async (req, res) => {
  try {
    const { id, role } = req.user;
    const { limit = 10, page = 1 } = req.query;
    
    const userModel = role === 'teacher' ? 'Teacher' : 'Student';
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get user activity history
    const interactions = await UserInteraction.find({ 
      userId: id,
      userModel 
    })
    .sort({ timestamp: -1 })
    .skip(skip)
    .limit(parseInt(limit));
    
    // Get total count for pagination
    const total = await UserInteraction.countDocuments({ 
      userId: id,
      userModel 
    });
    
    res.status(200).json({
      success: true,
      data: {
        interactions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get user activity history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Log custom user interaction
 * @route POST /api/interactions/log
 * @access Private
 */
const logUserInteraction = async (req, res) => {
  try {
    const { id, role } = req.user;
    const { actionType, actionDetails } = req.body;
    
    if (!actionType) {
      return res.status(400).json({
        success: false,
        message: 'Action type is required'
      });
    }
    
    const userModel = role === 'teacher' ? 'Teacher' : 'Student';
    
    // Log user interaction
    const interaction = await UserInteraction.logInteraction({
      userId: id,
      userModel,
      actionType,
      actionDetails: actionDetails || '',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'success'
    });
    
    res.status(201).json({
      success: true,
      data: interaction
    });
  } catch (error) {
    console.error('Log user interaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getUserActivityHistory,
  logUserInteraction
};