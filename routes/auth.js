const express = require('express');
const { requestMagicLink, verifyMagicLink, connectWallet } = require('../controllers/authController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/magic-link', requestMagicLink);
router.get('/magic-login/:token', verifyMagicLink);
router.post('/wallet-connect', connectWallet);
router.get('/me', authenticate, (req, res) => {
  res.json({ user: { id: req.user._id, email: req.user.email, role: req.user.role } });
});
router.get('/admin/dashboard', authenticate, authorizeAdmin, (req, res) => {
  res.json({ message: 'Admin dashboard access granted' });
});

module.exports = router;
