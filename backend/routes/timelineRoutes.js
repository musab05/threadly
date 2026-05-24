import express from 'express';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get career timeline for a user
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select(
      'name username profilePicture headline experience education certifications milestones createdAt'
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const events = [];

    // Account creation
    events.push({
      id: 'joined',
      type: 'milestone',
      icon: 'rocket',
      title: 'Joined Threadly',
      subtitle: `Started their professional journey`,
      date: user.createdAt,
      color: '#8b5cf6',
    });

    // Education events
    (user.education || []).forEach((edu, i) => {
      if (!edu.degree && !edu.fieldOfStudy) return;
      events.push({
        id: `edu-${i}`,
        type: 'education',
        icon: 'graduation',
        title: edu.degree || 'Education',
        subtitle: edu.fieldOfStudy || '',
        date: edu.startDate || edu.endDate || user.createdAt,
        color: '#3b82f6',
      });
    });

    // Experience events
    (user.experience || []).forEach((exp, i) => {
      if (!exp.title && !exp.company) return;
      events.push({
        id: `exp-${i}`,
        type: 'experience',
        icon: 'briefcase',
        title: exp.title || 'Role',
        subtitle: exp.company || '',
        description: exp.description || '',
        date: exp.startDate || user.createdAt,
        endDate: exp.endDate || null,
        color: '#22c55e',
      });
    });

    // Certification events
    (user.certifications || []).forEach((cert, i) => {
      if (!cert.name && !cert.issuer) return;
      events.push({
        id: `cert-${i}`,
        type: 'certification',
        icon: 'award',
        title: cert.name || 'Certification',
        subtitle: cert.issuer || '',
        date: cert.date || user.createdAt,
        url: cert.url || null,
        color: '#f59e0b',
      });
    });

    // Custom milestones
    (user.milestones || []).forEach((ms, i) => {
      events.push({
        id: `ms-${i}`,
        type: 'custom',
        icon: ms.icon || 'star',
        title: ms.title,
        subtitle: ms.description || '',
        date: ms.date || user.createdAt,
        color: ms.color || '#ec4899',
      });
    });

    // Sort chronologically (newest first)
    events.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          username: user.username,
          profilePicture: user.profilePicture,
          headline: user.headline,
        },
        events,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Add a custom milestone (own profile only)
router.post('/milestone', authMiddleware, async (req, res) => {
  try {
    const { title, description, date, icon, color } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.milestones) user.milestones = [];

    user.milestones.push({
      title,
      description: description || '',
      date: date ? new Date(date) : new Date(),
      icon: icon || 'star',
      color: color || '#ec4899',
    });

    await user.save();

    res.json({
      success: true,
      message: 'Milestone added successfully',
      data: user.milestones[user.milestones.length - 1],
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete a custom milestone
router.delete('/milestone/:index', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const idx = parseInt(req.params.index, 10);
    if (!user.milestones || idx < 0 || idx >= user.milestones.length) {
      return res.status(400).json({ success: false, message: 'Invalid milestone index' });
    }

    user.milestones.splice(idx, 1);
    await user.save();

    res.json({ success: true, message: 'Milestone deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
