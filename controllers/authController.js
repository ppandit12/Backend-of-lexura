const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendMagicLink } = require('../services/emailService');

const requestMagicLink = async (req, res) => {
  try {
    const { email } = req.body;

    let user = await User.findOne({ email });
    
    if (!user) {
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

    await sendMagicLink(email, magicToken);

    res.json({ message: 'Magic link sent to your email' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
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

module.exports = { requestMagicLink, verifyMagicLink, connectWallet };
