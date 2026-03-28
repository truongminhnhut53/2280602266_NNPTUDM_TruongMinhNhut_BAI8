require('dotenv').config();
const nodemailer = require('nodemailer');

// Tạo transporter dùng Mailtrap SMTP
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'sandbox.smtp.mailtrap.io',
  port: parseInt(process.env.MAIL_PORT) || 2525,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

/**
 * Gửi email thông báo mật khẩu cho user mới được tạo
 * @param {string} toEmail - Email người nhận
 * @param {string} username - Tên đăng nhập
 * @param {string} plainPassword - Mật khẩu dạng plain text (chưa hash)
 */
async function sendWelcomeEmail(toEmail, username, plainPassword) {
  const mailOptions = {
    from: `"NNPTUD System" <${process.env.MAIL_FROM || 'noreply@nnptud.edu.vn'}>`,
    to: toEmail,
    subject: '🎉 Tài khoản của bạn đã được tạo thành công',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Chào mừng đến với NNPTUD!</h1>
        </div>
        <div style="padding: 30px; background: #ffffff;">
          <p style="color: #333; font-size: 16px;">Xin chào <strong>${username}</strong>,</p>
          <p style="color: #555;">Tài khoản của bạn đã được tạo thành công. Dưới đây là thông tin đăng nhập:</p>
          <div style="background: #f5f5f5; border-left: 4px solid #667eea; padding: 15px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>👤 Username:</strong> ${username}</p>
            <p style="margin: 5px 0;"><strong>📧 Email:</strong> ${toEmail}</p>
            <p style="margin: 5px 0;"><strong>🔑 Password:</strong> <code style="background: #e8e8e8; padding: 2px 6px; border-radius: 3px; font-size: 14px;">${plainPassword}</code></p>
          </div>
          <p style="color: #e74c3c; font-size: 13px;">⚠️ Vui lòng đổi mật khẩu ngay sau khi đăng nhập lần đầu để bảo mật tài khoản.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #aaa; font-size: 12px; text-align: center;">Email này được gửi tự động từ hệ thống NNPTUD. Vui lòng không trả lời email này.</p>
        </div>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { sendWelcomeEmail };
