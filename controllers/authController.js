const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendMagicLink, sendVerificationEmail } = require('../services/emailService');

const requestMagicLink = async (req, res) => {
  try {
    console.log('[MAGIC-LINK] Request:', req.body);
    const { email } = req.body;

    let user = await User.findOne({ email });
    
    if (!user) {
      console.log('[MAGIC-LINK] Creating new user');
      user = new User({
        email,
        password: crypto.randomBytes(32).toString('hex'),
        role: 'user',
        isVerified: true,
      });
      await user.save();
    }

    const magicToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );

    console.log('[MAGIC-LINK] Sending email to:', email);
    await sendMagicLink(email, magicToken);
    console.log('[MAGIC-LINK] Email sent successfully');

    res.json({ message: 'Magic link sent to your email' });
  } catch (error) {
    console.error('[MAGIC-LINK] Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const connectWallet = async (req, res) => {
  try {
    const { walletAddress } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ message: 'Wallet address required' });
    }

    let user = await User.findOne({ walletAddress });

    if (!user) {
      user = new User({
        email: `${walletAddress.slice(0, 8)}@wallet.local`,
        password: crypto.randomBytes(32).toString('hex'),
        walletAddress,
        role: 'user',
        isVerified: true,
      });
      await user.save();
    }

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ 
      token, 
      user: { 
        id: user._id, 
        email: user.email,
        walletAddress: user.walletAddress,
        role: user.role 
      } 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const verifyMagicLink = async (req, res) => {
  try {
    const { token } = req.params;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    user.lastLogin = new Date();
    await user.save();

    const sessionToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ 
      token: sessionToken, 
      user: { 
        id: user._id, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const signup = async (req, res) => {
  try {
    console.log('[SIGNUP] Request:', req.body);
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('[SIGNUP] User exists');
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = new User({
      email,
      password: hashedPassword,
      verificationToken,
      role: 'user',
      isVerified: false,
    });

    await user.save();
    console.log('[SIGNUP] Sending verification email');
    await sendVerificationEmail(email, verificationToken);
    console.log('[SIGNUP] Success');

    res.json({ message: 'Signup successful! Check your email to verify your account.' });
  } catch (error) {
    console.error('[SIGNUP] Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const login = async (req, res) => {
  try {
    console.log('[LOGIN] Request:', req.body);
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      console.log('[LOGIN] User not found');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      console.log('[LOGIN] User not verified');
      return res.status(401).json({ message: 'Please verify your email first' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('[LOGIN] Password mismatch');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('[LOGIN] Success:', email);
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('[LOGIN] Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const verifyEmail = async (req, res) => {
  try {
    console.log('[VERIFY] Token:', req.params.token);
    const { token } = req.params;

    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      console.log('[VERIFY] Invalid token');
      return res.status(400).json({ message: 'Invalid verification token' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    console.log('[VERIFY] Success:', user.email);
    res.json({ message: 'Email verified successfully! You can now log in.' });
  } catch (error) {
    console.error('[VERIFY] Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { requestMagicLink, verifyMagicLink, connectWallet, signup, login, verifyEmail };
