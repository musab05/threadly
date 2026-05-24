import express from 'express';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Analyze skill gap between user's skills and a target role
router.get('/analyze', authMiddleware, async (req, res) => {
  try {
    const { targetRole } = req.query;
    if (!targetRole) {
      return res.status(400).json({
        success: false,
        message: 'targetRole query parameter is required',
      });
    }

    // Get user's current skills
    const user = await User.findById(req.userId).select('skills experience');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userSkills = (user.skills || []).map((s) =>
      (typeof s === 'string' ? s : s.name || '').toLowerCase().trim()
    ).filter(Boolean);

    // Find jobs matching the target role and aggregate required skills
    const regex = new RegExp(targetRole.trim(), 'i');
    const matchingJobs = await Job.find({
      $or: [
        { title: regex },
        { description: regex },
      ],
    }).select('skillsRequired title company');

    // Tally skill demand frequency
    const skillDemand = {};
    matchingJobs.forEach((job) => {
      (job.skillsRequired || []).forEach((skill) => {
        const key = skill.toLowerCase().trim();
        if (!key) return;
        if (!skillDemand[key]) {
          skillDemand[key] = { name: skill.trim(), count: 0 };
        }
        skillDemand[key].count++;
      });
    });

    // Sort by demand
    const demandedSkills = Object.values(skillDemand).sort(
      (a, b) => b.count - a.count
    );

    // Categorise
    const matchedSkills = [];
    const missingSkills = [];

    demandedSkills.forEach((ds) => {
      const key = ds.name.toLowerCase();
      if (userSkills.includes(key)) {
        matchedSkills.push({
          name: ds.name,
          demandScore: ds.count,
          status: 'matched',
        });
      } else {
        missingSkills.push({
          name: ds.name,
          demandScore: ds.count,
          status: 'missing',
          // Simple learning resource suggestions
          suggestedResources: getSuggestedResources(ds.name),
        });
      }
    });

    // Skills user has that aren't demanded for this role (bonus skills)
    const demandedKeys = new Set(demandedSkills.map((d) => d.name.toLowerCase()));
    const bonusSkills = userSkills
      .filter((s) => !demandedKeys.has(s))
      .map((s) => ({ name: s, status: 'bonus' }));

    const totalDemanded = demandedSkills.length || 1;
    const matchPercentage = Math.round((matchedSkills.length / totalDemanded) * 100);

    res.json({
      success: true,
      data: {
        targetRole: targetRole.trim(),
        matchPercentage,
        totalJobsAnalyzed: matchingJobs.length,
        matchedSkills,
        missingSkills,
        bonusSkills,
        readinessLevel: getReadinessLevel(matchPercentage),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get popular target roles (from existing jobs)
router.get('/popular-roles', async (req, res) => {
  try {
    const roles = await Job.aggregate([
      { $group: { _id: '$title', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]);

    res.json({
      success: true,
      data: roles.map((r) => ({ title: r._id, count: r.count })),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

function getReadinessLevel(percentage) {
  if (percentage >= 80) return { level: 'Excellent', emoji: '🚀', color: '#22c55e' };
  if (percentage >= 60) return { level: 'Strong', emoji: '💪', color: '#3b82f6' };
  if (percentage >= 40) return { level: 'Growing', emoji: '📈', color: '#eab308' };
  if (percentage >= 20) return { level: 'Developing', emoji: '🌱', color: '#f97316' };
  return { level: 'Early Stage', emoji: '🎯', color: '#ef4444' };
}

function getSuggestedResources(skillName) {
  const skill = skillName.toLowerCase();
  const resources = [];

  // Generic learning suggestions based on skill patterns
  resources.push({
    type: 'search',
    title: `Learn ${skillName}`,
    url: `https://www.google.com/search?q=learn+${encodeURIComponent(skillName)}+free+course`,
  });

  if (['javascript', 'python', 'react', 'node.js', 'typescript', 'java', 'c++', 'go', 'rust'].some(
    (t) => skill.includes(t)
  )) {
    resources.push({
      type: 'documentation',
      title: `${skillName} Official Docs`,
      url: `https://www.google.com/search?q=${encodeURIComponent(skillName)}+official+documentation`,
    });
  }

  return resources;
}

export default router;
