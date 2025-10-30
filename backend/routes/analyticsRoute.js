import express from 'express';
import analyticsService from '../services/analyticsService.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. Real-time Analytics Dashboard
router.get('/dashboard/engagement', authMiddleware, async (req, res) => {
  try {
    const metrics = await analyticsService.getUserEngagementMetrics(req.userId);
    res.json({ success: true, data: metrics });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/dashboard/posts', authMiddleware, async (req, res) => {
  try {
    const analytics = await analyticsService.getPostPerformanceAnalytics(req.userId);
    res.json({ success: true, data: analytics[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/dashboard/network', authMiddleware, async (req, res) => {
  try {
    const growth = await analyticsService.getNetworkGrowthTracking(req.userId);
    res.json({ success: true, data: growth[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/dashboard/applications', authMiddleware, async (req, res) => {
  try {
    const rates = await analyticsService.getJobApplicationSuccessRates(req.userId);
    res.json({ success: true, data: rates[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. Content Recommendation Engine
router.get('/feed/personalized', authMiddleware, async (req, res) => {
  try {
    const feed = await analyticsService.getPersonalizedFeed(req.userId, parseInt(req.query.limit) || 20);
    res.json({ success: true, posts: feed });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/posts/trending', async (req, res) => {
  try {
    const trending = await analyticsService.getTrendingPosts(parseInt(req.query.limit) || 10);
    res.json({ success: true, posts: trending });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/posts/:postId/similar', async (req, res) => {
  try {
    const similar = await analyticsService.getSimilarContentSuggestions(req.params.postId, parseInt(req.query.limit) || 5);
    res.json({ success: true, posts: similar });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/profile/interests', authMiddleware, async (req, res) => {
  try {
    const interests = await analyticsService.getUserInterestProfiling(req.userId);
    res.json({ success: true, data: interests[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 3. Predictive Analytics
router.get('/predict/job-success/:jobId', authMiddleware, async (req, res) => {
  try {
    const prediction = await analyticsService.predictJobApplicationSuccess(req.userId, req.params.jobId);
    res.json({ success: true, data: prediction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/predict/salary', async (req, res) => {
  try {
    const { skills, experience, location } = req.body;
    const prediction = await analyticsService.predictSalary(skills, experience, location);
    res.json({ success: true, data: prediction[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/predict/career-path', authMiddleware, async (req, res) => {
  try {
    const recommendations = await analyticsService.getCareerPathRecommendations(req.userId);
    res.json({ success: true, careers: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/predict/connection/:targetUserId', authMiddleware, async (req, res) => {
  try {
    const prediction = await analyticsService.predictConnectionAcceptance(req.userId, req.params.targetUserId);
    res.json({ success: true, data: prediction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 6. Time Series Analytics
router.get('/timeseries/activity', authMiddleware, async (req, res) => {
  try {
    const patterns = await analyticsService.getUserActivityPatterns(req.userId);
    res.json({ success: true, data: patterns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/timeseries/peak-engagement', async (req, res) => {
  try {
    const peaks = await analyticsService.getPeakEngagementTimes();
    res.json({ success: true, data: peaks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/timeseries/job-trends', async (req, res) => {
  try {
    const trends = await analyticsService.getSeasonalJobTrends();
    res.json({ success: true, data: trends });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/timeseries/growth-forecast', async (req, res) => {
  try {
    const forecast = await analyticsService.getGrowthForecasting();
    res.json({ success: true, data: forecast });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;