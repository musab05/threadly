import express from 'express';
import SalaryInsight from '../models/SalaryInsight.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Submit a salary insight (authenticated, but stored anonymously)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      jobTitle,
      industry,
      experienceYears,
      salary,
      currency,
      location,
      employmentType,
      satisfactionRating,
      includesBenefits,
      isRemote,
    } = req.body;

    if (!jobTitle || salary == null || experienceYears == null) {
      return res.status(400).json({
        success: false,
        message: 'jobTitle, salary, and experienceYears are required',
      });
    }

    const insight = await SalaryInsight.findOneAndUpdate(
      { user: req.userId, jobTitle: jobTitle.trim().toLowerCase() },
      {
        user: req.userId,
        jobTitle: jobTitle.trim(),
        industry,
        experienceYears,
        salary,
        currency: currency || 'USD',
        location,
        employmentType,
        satisfactionRating,
        includesBenefits,
        isRemote,
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'Salary insight submitted anonymously',
      data: { id: insight._id },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a salary for this role. It has been updated.',
      });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get aggregated salary data for a job title (anonymous — no user info)
router.get('/by-role', async (req, res) => {
  try {
    const { jobTitle } = req.query;
    if (!jobTitle) {
      return res.status(400).json({ success: false, message: 'jobTitle query is required' });
    }

    const regex = new RegExp(jobTitle.trim(), 'i');

    const results = await SalaryInsight.aggregate([
      { $match: { jobTitle: regex } },
      {
        $group: {
          _id: null,
          avgSalary: { $avg: '$salary' },
          minSalary: { $min: '$salary' },
          maxSalary: { $max: '$salary' },
          medianSalaries: { $push: '$salary' },
          avgExperience: { $avg: '$experienceYears' },
          avgSatisfaction: { $avg: '$satisfactionRating' },
          totalResponses: { $sum: 1 },
          remoteCount: {
            $sum: { $cond: ['$isRemote', 1, 0] },
          },
        },
      },
    ]);

    // Experience-band breakdown
    const byExperience = await SalaryInsight.aggregate([
      { $match: { jobTitle: regex } },
      {
        $bucket: {
          groupBy: '$experienceYears',
          boundaries: [0, 2, 5, 10, 15, 50],
          default: '15+',
          output: {
            avgSalary: { $avg: '$salary' },
            count: { $sum: 1 },
          },
        },
      },
    ]);

    // Location breakdown
    const byLocation = await SalaryInsight.aggregate([
      { $match: { jobTitle: regex, location: { $exists: true, $ne: '' } } },
      {
        $group: {
          _id: '$location',
          avgSalary: { $avg: '$salary' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const summary = results[0] || {
      avgSalary: 0,
      minSalary: 0,
      maxSalary: 0,
      avgExperience: 0,
      avgSatisfaction: 0,
      totalResponses: 0,
      remoteCount: 0,
    };

    // Calculate median
    if (summary.medianSalaries && summary.medianSalaries.length > 0) {
      const sorted = summary.medianSalaries.sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      summary.medianSalary =
        sorted.length % 2 !== 0
          ? sorted[mid]
          : (sorted[mid - 1] + sorted[mid]) / 2;
      delete summary.medianSalaries;
    }

    const expLabels = ['0-2 yrs', '2-5 yrs', '5-10 yrs', '10-15 yrs', '15+ yrs'];
    const formattedByExperience = byExperience.map((b, i) => ({
      label: expLabels[i] || `${b._id}+`,
      avgSalary: Math.round(b.avgSalary),
      count: b.count,
    }));

    res.json({
      success: true,
      data: {
        ...summary,
        avgSalary: Math.round(summary.avgSalary || 0),
        minSalary: Math.round(summary.minSalary || 0),
        maxSalary: Math.round(summary.maxSalary || 0),
        medianSalary: Math.round(summary.medianSalary || 0),
        byExperience: formattedByExperience,
        byLocation: byLocation.map((l) => ({
          location: l._id,
          avgSalary: Math.round(l.avgSalary),
          count: l.count,
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get trending roles (top searched/submitted)
router.get('/trending', async (req, res) => {
  try {
    const trending = await SalaryInsight.aggregate([
      {
        $group: {
          _id: '$jobTitle',
          avgSalary: { $avg: '$salary' },
          count: { $sum: 1 },
          avgSatisfaction: { $avg: '$satisfactionRating' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      data: trending.map((t) => ({
        jobTitle: t._id,
        avgSalary: Math.round(t.avgSalary),
        responses: t.count,
        avgSatisfaction: t.avgSatisfaction ? t.avgSatisfaction.toFixed(1) : null,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
