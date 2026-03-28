/**
 * Tạo chuỗi mật khẩu ngẫu nhiên 16 ký tự
 * Bao gồm: chữ hoa, chữ thường, số và ký tự đặc biệt
 */
function generateRandomPassword(length = 16) {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  const allChars = uppercase + lowercase + numbers + specialChars;
  let password = '';
  
  // Đảm bảo có ít nhất 1 ký tự từ mỗi loại
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += specialChars[Math.floor(Math.random() * specialChars.length)];
  
  // Điền nốt ký tự còn lại
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Xáo trộn các ký tự
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

module.exports = { generateRandomPassword };
