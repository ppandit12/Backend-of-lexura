const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

const sendMagicLink = async (email, token) => {
  const magicUrl = `${process.env.CLIENT_URL}/magic-login/${token}`;
  
  await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: email,
    subject: 'Your Magic Login Link ✨',
    html: `
      <h2>Magic Link Login</h2>
      <p>Click the link below to sign in:</p>
      <a href="${magicUrl}" style="display:inline-block;padding:12px 24px;background:#0066ff;color:white;text-decoration:none;border-radius:6px;">Sign In</a>
      <p style="color:#666;font-size:14px;margin-top:20px;">Link expires in 10 minutes</p>
    `,
  });
};

const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:8080'}/verify/${token}`;
  
  await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: email,
    subject: 'Verify Your Email',
    html: `
      <h2>Email Verification</h2>
      <p>Click the link below to verify your email:</p>
      <a href="${verificationUrl}" style="display:inline-block;padding:12px 24px;background:#0066ff;color:white;text-decoration:none;border-radius:6px;">Verify Email</a>
    `,
  });
};

module.exports = { sendMagicLink, sendVerificationEmail };
