require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const crypto = require('crypto');

const User = require('../schemas/users');
const Role = require('../schemas/roles');
const { sendWelcomeEmail } = require('../utils/mailHandler');

// ─── Helper: tạo password ngẫu nhiên 16 ký tự ───────────────────────────────
function generatePassword(length = 16) {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  const bytes = crypto.randomBytes(length);
  return Array.from(bytes)
    .map((b) => chars[b % chars.length])
    .join('');
}

// ─── Main ────────────────────────────────────────────────────────────────────
async function main() {
  // 1. Kết nối MongoDB
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/NNPTUD-S4';
  await mongoose.connect(mongoUri);
  console.log('✅ Đã kết nối MongoDB:', mongoUri);

  // 2. Tìm role "user" (tìm theo name, không phân biệt hoa thường)
  let userRole = await Role.findOne({ name: /^user$/i });
  if (!userRole) {
    // Tự tạo role nếu chưa có
    userRole = await Role.create({ name: 'user', description: 'Regular user' });
    console.log('ℹ️  Đã tạo role "user" mới:', userRole._id);
  } else {
    console.log('ℹ️  Tìm thấy role "user":', userRole._id);
  }

  // 3. Đọc file CSV
  const csvPath = path.join(__dirname, '../data/users.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(csvContent, {
    columns: true,       // dòng đầu là header
    skip_empty_lines: true,
    trim: true,
  });
  console.log(`📋 Đọc được ${records.length} users từ CSV`);

  // 4. Import từng user
  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const record of records) {
    const { username, email } = record;

    // Kiểm tra trùng
    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      console.log(`⚠️  Bỏ qua (đã tồn tại): ${username} / ${email}`);
      skipCount++;
      continue;
    }

    // Tạo password ngẫu nhiên 16 ký tự
    const plainPassword = generatePassword(16);

    try {
      // Tạo user (password sẽ được hash tự động bởi pre-save hook)
      const newUser = new User({
        username,
        email,
        password: plainPassword,
        role: userRole._id,
      });
      await newUser.save();

      // Gửi email thông báo
      await sendWelcomeEmail(email, username, plainPassword);

      console.log(`✅ Tạo & gửi mail thành công: ${username} <${email}>`);
      successCount++;
    } catch (err) {
      console.error(`❌ Lỗi với ${username}: ${err.message}`);
      errorCount++;
    }
  }

  // 5. Tổng kết
  console.log('\n══════════════════════════════════════');
  console.log('📊 KẾT QUẢ IMPORT:');
  console.log(`   ✅ Thành công : ${successCount}`);
  console.log(`   ⚠️  Bỏ qua    : ${skipCount}`);
  console.log(`   ❌ Lỗi       : ${errorCount}`);
  console.log('══════════════════════════════════════');

  await mongoose.disconnect();
  console.log('🔌 Đã ngắt kết nối MongoDB');
}

main().catch((err) => {
  console.error('💥 Lỗi nghiêm trọng:', err);
  process.exit(1);
});
