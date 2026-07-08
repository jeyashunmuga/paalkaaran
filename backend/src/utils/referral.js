export function generateReferralCode() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  let code = '';

  for (let i = 0; i < 3; i += 1) {
    code += letters[Math.floor(Math.random() * letters.length)];
  }

  for (let i = 0; i < 3; i += 1) {
    code += digits[Math.floor(Math.random() * digits.length)];
  }

  return code;
}
