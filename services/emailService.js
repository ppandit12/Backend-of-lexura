const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

const sendMagicLink = async (email, token) => {
  const magicUrl = `${process.env.CLIENT_URL}/magic-login/${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your Magic Login Link ✨',
    html: `
      <h2>Magic Link Login</h2>
      <p>Click the link below to sign in:</p>
      <a href="${magicUrl}" style="display:inline-block;padding:12px 24px;background:#0066ff;color:white;text-decoration:none;border-radius:6px;">Sign In</a>
      <p style="color:#666;font-size:14px;margin-top:20px;">Link expires in 10 minutes</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:8080'}/verify/${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Verify Your Email',
    html: `
      <h2>Email Verification</h2>
      <p>Click the link below to verify your email:</p>
      <a href="${verificationUrl}" style="display:inline-block;padding:12px 24px;background:#0066ff;color:white;text-decoration:none;border-radius:6px;">Verify Email</a>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendMagicLink, sendVerificationEmail };
