const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validateUserPayload, isValidEmail } = require('../utils/validators');

const JWT_SECRET = process.env.JWT_SECRET || 'contact-management-secret';

function generateToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });
}

exports.register = async (req, res) => {
  try {
    const error = validateUserPayload(req.body);
    if (error) return res.status(400).json({ error });

    const email = req.body.email.trim().toLowerCase();
    const username = req.body.username.trim();
    const password = req.body.password;

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) return res.status(400).json({ error: 'Email or name already in use.' });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hash });
    const token = generateToken(user._id);

    res.status(201).json({ token, user: { id: user._id, username: user.username, email: user.email, profilePhoto: user.profilePhoto } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to register user.' });
  }
};

exports.login = async (req, res) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid email or password.' });

    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, username: user.username, email: user.email, profilePhoto: user.profilePhoto } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to log in.' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password -resetOtp -resetOtpExpiry');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to fetch profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = {};
    if (req.body.username) updates.username = req.body.username.trim();
    if (req.body.password) {
      if (req.body.password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
      updates.password = await bcrypt.hash(req.body.password, 10);
    }

    if (req.file) {
      updates.profilePhoto = `/uploads/users/${req.file.filename}`;
    }

    if (updates.username) {
      const duplicate = await User.findOne({ username: updates.username, _id: { $ne: req.userId } });
      if (duplicate) return res.status(400).json({ error: 'Username already in use.' });
    }

    const updated = await User.findByIdAndUpdate(req.userId, updates, { new: true }).select('-password -resetOtp -resetOtpExpiry');
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Valid email is required.' });

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: 'If an account exists, a password reset code has been sent.' });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    user.resetOtp = otp;
    user.resetOtpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.json({ message: 'If an account exists, a password reset code has been sent.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = req.body.otp?.trim();
    const password = req.body.password;

    if (!email || !otp || !password) return res.status(400).json({ error: 'Email, OTP, and new password are required.' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

    const user = await User.findOne({ email, resetOtp: otp });
    if (!user) return res.status(400).json({ error: 'Invalid OTP or email.' });
    if (!user.resetOtpExpiry || user.resetOtpExpiry < new Date()) return res.status(400).json({ error: 'OTP has expired.' });

    user.password = await bcrypt.hash(password, 10);
    user.resetOtp = '';
    user.resetOtpExpiry = null;
    await user.save();

    res.json({ message: 'Password reset successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

