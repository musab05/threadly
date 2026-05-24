import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import User from '../models/User.js';
import Company from '../models/Company.js';
import dotenv from 'dotenv';

dotenv.config();
const router = express.Router();

const generateAuthResponse = user => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      username: user.username || '',
      profilePicture: user.profilePicture || '',
      headline: user.headline || '',
      accountType: user.accountType || 'student',
      status: user.status || 'student',
      profession: user.profession || '',
      role: user.role || 'student',
    },
  };
};

const makeBaseFromEmail = (email = '') => {
  const [localPart] = email.split('@');
  return (
    localPart
      .toString()
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\-]/g, '')
      .slice(0, 20) || 'user'
  );
};

const generateUniqueUsername = async email => {
  const base = makeBaseFromEmail(email);
  let username = base;
  let exists = await User.findOne({ username });
  let attempts = 0;

  while (exists) {
    const suffix = nanoid(6).toLowerCase();
    username = `${base}-${suffix}`;
    exists = await User.findOne({ username });
    attempts += 1;
    if (attempts >= 8) {
      username = `${base}-${nanoid(10).toLowerCase()}`;
      break;
    }
  }
  return username;
};


router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, accountType, status, profession } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: 'Name, email and password are required' });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const username = await generateUniqueUsername(email);
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);


    const allowedAccountTypes = ['student', 'employee', 'company'];
    const allowedStatuses = [
      'student',
      'employed',
      'looking',
      'freelancer',
      'hiring',
    ];

    const userData = {
      name,
      email,
      username,
      password: hashedPassword,
      accountType: allowedAccountTypes.includes(accountType)
        ? accountType
        : 'student',
      status: allowedStatuses.includes(status) ? status : 'student',
    };

    if (profession) userData.profession = profession;

    const user = new User(userData);
    await user.save();

    if (accountType === 'company' && name) {
      try {
        await Company.findOneAndUpdate(
          { name: { $regex: `^${name}$`, $options: 'i' } },
          { name: name.trim(), createdBy: user._id },
          { upsert: true, new: true }
        );
      } catch (err) {
        console.error('Error creating company record:', err);
      }
    }

    return res.status(201).json(generateAuthResponse(user));
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});


router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res
        .status(400)
        .json({ message: 'Email and password are required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: 'Invalid credentials' });

    return res.json(generateAuthResponse(user));
  } catch (err) {
    console.error('Signin error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    console.log(`\n\n=== PASSWORD RESET OTP ===\nEmail: ${email}\nOTP: ${otp}\n==========================\n\n`);
    return res.json({ message: 'OTP sent to email (check console logs)' });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP required' });

    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordOtp: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired OTP' });
    
    return res.json({ message: 'OTP verified successfully' });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) return res.status(400).json({ message: 'All fields are required' });

    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordOtp: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired OTP' });

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetPasswordOtp = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: 'Password reset successfully' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
