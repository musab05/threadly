import express from 'express';
import recommendationService from '../services/recommendationService.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get job recommendations
router.get('/jobs', authMiddleware, async (req, res) => {
  try {
    const recommendations = await recommendationService.getJobRecommendations(
      req.userId,
      parseInt(req.query.limit) || 10
    );
    
    res.json({
      success: true,
      recommendations,
      count: recommendations.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get connection suggestions
router.get('/connections', authMiddleware, async (req, res) => {
  try {
    const suggestions = await recommendationService.getConnectionSuggestions(
      req.userId,
      parseInt(req.query.limit) || 5
    );
    
    res.json({
      success: true,
      suggestions,
      count: suggestions.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get user engagement analytics
router.get('/analytics/engagement', authMiddleware, async (req, res) => {
  try {
    const score = await recommendationService.calculateUserEngagementScore(req.userId);
    
    res.json({
      success: true,
      engagementScore: score,
      level: score > 5 ? 'High' : score > 2 ? 'Medium' : 'Low'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;