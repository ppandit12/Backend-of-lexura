const nodemailer = require('nodemailer');

// Email service configuration - supports Resend (production) and Gmail (development)
const createEmailService = () => {
  const emailProvider = process.env.EMAIL_PROVIDER || 'console';
              console.log(process.env.EMAIL_USER,process.env.EMAIL_PASS)

  console.log(`📧 Email Service: ${emailProvider}`);

  // Resend API for production (works on Render, Vercel, etc.)
  if (emailProvider === 'resend' && process.env.RESEND_API_KEY) {
    const Resend = require('resend').Resend;
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    return {
      sendMail: async (mailOptions) => {
        try {
            console.log(process.env.EMAIL_USER,process.env.EMAIL_PASS)

          const data = await resend.emails.send({
            from: mailOptions.from || 'Kryptronix <onboarding@resend.dev>',
            to: mailOptions.to,
            subject: mailOptions.subject,
            html: mailOptions.html || mailOptions.text,
          });
          console.log('✅ Email sent via Resend:', data.id);
          return { messageId: data.id };
        } catch (error) {
          console.error('❌ Resend email error:', error);
          throw error;
        }
      }
    };
  }

  // Gmail SMTP for local development
  console.log(process.env.EMAIL_USER,process.env.EMAIL_PASS)
  if (emailProvider === 'gmail' && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  // If no valid email configuration, throw error
  console.error('❌ Email service not configured properly!');
  console.error('💡 Configure email in your .env file:');
  console.error('   For Gmail (local):');
  console.error('   EMAIL_PROVIDER=gmail');
  console.error('   EMAIL_USER=your-email@gmail.com');
  console.error('   EMAIL_PASS=your-app-password');
  console.error('   ');
  console.error('   For Resend (production):');
  console.error('   EMAIL_PROVIDER=resend');
  console.error('   RESEND_API_KEY=re_your_key');
  console.error('   EMAIL_USER=Kryptronix <onboarding@resend.dev>');
  throw new Error('Email service not configured. Please check your .env file.');
};

const emailService = createEmailService();

const sendMagicLink = async (email, token) => {
  const magicUrl = `${process.env.CLIENT_URL}/magic-login/${token}`;
  
  await emailService.sendMail({
    from: process.env.EMAIL_USER || 'noreply@kryptronix.com',
    to: email,
    subject: 'Your Magic Login Link ✨',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.1);">
                <tr>
                  <td style="padding:40px;text-align:center;">
                    <div style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);width:80px;height:80px;margin:0 auto 24px;border-radius:50%;display:flex;align-items:center;justify-content:center;">
                      <span style="font-size:40px;">✨</span>
                    </div>
                    <h1 style="margin:0 0 16px;color:#1a1a1a;font-size:28px;font-weight:700;">Magic Link Login</h1>
                    <p style="margin:0 0 32px;color:#666;font-size:16px;line-height:1.6;">Click the button below to securely sign in to your account. No password needed!</p>
                    <a href="${magicUrl}" style="display:inline-block;padding:16px 48px;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-size:16px;font-weight:600;box-shadow:0 4px 12px rgba(102,126,234,0.4);transition:all 0.3s;">Sign In Now</a>
                    <p style="margin:32px 0 0;color:#999;font-size:14px;">🔒 This link expires in 10 minutes</p>
                    <p style="margin:8px 0 0;color:#999;font-size:12px;">If you didn't request this, please ignore this email.</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px;background:#f8f9fa;border-radius:0 0 12px 12px;text-align:center;">
                    <p style="margin:0;color:#999;font-size:12px;">© 2025 Kryptronix. All rights reserved.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
};

const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:8080'}/verify/${token}`;
  
  await emailService.sendMail({
    from: process.env.EMAIL_USER || 'noreply@kryptronix.com',
    to: email,
    subject: 'Verify Your Email ✅',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.1);">
                <tr>
                  <td style="padding:40px;text-align:center;">
                    <div style="background:linear-gradient(135deg,#11998e 0%,#38ef7d 100%);width:80px;height:80px;margin:0 auto 24px;border-radius:50%;display:flex;align-items:center;justify-content:center;">
                      <span style="font-size:40px;">✅</span>
                    </div>
                    <h1 style="margin:0 0 16px;color:#1a1a1a;font-size:28px;font-weight:700;">Verify Your Email</h1>
                    <p style="margin:0 0 32px;color:#666;font-size:16px;line-height:1.6;">Welcome! Please verify your email address to complete your registration.</p>
                    <a href="${verificationUrl}" style="display:inline-block;padding:16px 48px;background:linear-gradient(135deg,#11998e 0%,#38ef7d 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-size:16px;font-weight:600;box-shadow:0 4px 12px rgba(17,153,142,0.4);transition:all 0.3s;">Verify Email</a>
                    <p style="margin:32px 0 0;color:#999;font-size:12px;">If you didn't create an account, please ignore this email.</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px;background:#f8f9fa;border-radius:0 0 12px 12px;text-align:center;">
                    <p style="margin:0;color:#999;font-size:12px;">© 2025 Kryptronix. All rights reserved.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
};

module.exports = { sendMagicLink, sendVerificationEmail };
