const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/**
 * Send OTP email with branded TORVÉ MAISON template
 */
async function sendOtpEmail(toEmail, otp, purpose = 'reset') {
  const subject = purpose === 'reset'
    ? 'TORVÉ MAISON — Password Reset Code'
    : 'TORVÉ MAISON — Email Verification Code';

  const heading = purpose === 'reset'
    ? 'Password Reset Request'
    : 'Verify Your Email';

  const description = purpose === 'reset'
    ? 'We received a request to reset the password for your TORVÉ MAISON account. Use the verification code below to proceed.'
    : 'Welcome to TORVÉ MAISON. Use the verification code below to verify your email address.';

  const htmlTemplate = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin:0; padding:0; background-color:#000000; font-family: Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000; padding: 40px 20px;">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background-color:#0a0a0a; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; overflow: hidden;">
            
            <!-- Header -->
            <tr>
              <td style="padding: 40px 40px 20px; text-align: center; border-bottom: 1px solid rgba(212,175,55,0.2);">
                <h1 style="margin:0; font-size: 22px; font-weight: 300; letter-spacing: 0.4em; color: #ffffff;">TORVÉ MAISON</h1>
                <p style="margin: 6px 0 0; font-size: 8px; letter-spacing: 0.5em; color: #888888; text-transform: uppercase;">Luxury Fashion House</p>
              </td>
            </tr>
            
            <!-- Body -->
            <tr>
              <td style="padding: 40px;">
                <h2 style="margin: 0 0 16px; font-size: 18px; font-weight: 300; letter-spacing: 0.15em; color: #ffffff;">${heading}</h2>
                <p style="margin: 0 0 32px; font-size: 13px; line-height: 1.7; color: #999999;">${description}</p>
                
                <!-- OTP Code -->
                <div style="text-align: center; margin: 32px 0;">
                  <div style="display: inline-block; background: linear-gradient(135deg, #1a1a1a, #0d0d0d); border: 1px solid rgba(212,175,55,0.3); border-radius: 8px; padding: 20px 40px;">
                    <span style="font-size: 32px; font-weight: 300; letter-spacing: 0.5em; color: #D4AF37;">${otp}</span>
                  </div>
                </div>
                
                <p style="margin: 24px 0 0; font-size: 11px; color: #666666; text-align: center;">This code expires in <strong style="color:#999;">5 minutes</strong></p>
                <p style="margin: 8px 0 0; font-size: 11px; color: #555555; text-align: center;">If you didn't request this, please ignore this email.</p>
              </td>
            </tr>
            
            <!-- Footer -->
            <tr>
              <td style="padding: 24px 40px; text-align: center; border-top: 1px solid rgba(255,255,255,0.05);">
                <p style="margin: 0; font-size: 10px; color: #444444; letter-spacing: 0.15em;">© 2026 TORVÉ MAISON. ALL RIGHTS RESERVED.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;

  const mailOptions = {
    from: `"TORVÉ MAISON" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: subject,
    html: htmlTemplate
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { sendOtpEmail };
