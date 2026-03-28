require('dotenv').config();
const { sendWelcomeEmail } = require('../utils/mailHandler');

async function testMail() {
  console.log('📧 Đang gửi email test đến Mailtrap...');
  console.log(`   Host: ${process.env.MAIL_HOST}`);
  console.log(`   Port: ${process.env.MAIL_PORT}`);
  console.log(`   User: ${process.env.MAIL_USER}`);

  try {
    const result = await sendWelcomeEmail(
      'test@example.com',
      'testuser',
      'TestPass@12345678'
    );
    console.log('✅ Gửi email thành công!');
    console.log('   Message ID:', result.messageId);
    console.log('\n👉 Vào https://mailtrap.io → Inboxes để xem email nhận được.');
  } catch (err) {
    console.error('❌ Gửi email thất bại:', err.message);
  }
}

testMail();
