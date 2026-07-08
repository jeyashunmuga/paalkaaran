import { saveToken, request } from './api.js';

const signupForm = document.getElementById('signupForm');
const roleSelect = document.getElementById('role');
const referralContainer = document.getElementById('referralContainer');
const sendOtpBtn = document.getElementById('sendOtpBtn');
const verifyOtpBtn = document.getElementById('verifyOtpBtn');
const stepOne = document.getElementById('stepOne');
const stepTwo = document.getElementById('stepTwo');
const signupMessage = document.getElementById('signupMessage');

function updateReferralVisibility() {
  const role = roleSelect.value;
  referralContainer.classList.toggle('hidden', role !== 'customer');
}

async function sendOtp() {
  signupMessage.textContent = '';
  const email = document.getElementById('email').value.trim();
  const role = roleSelect.value;
  const referralCode = document.getElementById('referralCode').value.trim();

  try {
    await request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, role, referralCode }),
    });
    signupMessage.textContent = 'OTP sent. Check your email.';
    stepOne.classList.add('hidden');
    stepTwo.classList.remove('hidden');
  } catch (error) {
    signupMessage.textContent = error.message;
  }
}

async function verifyOtp() {
  signupMessage.textContent = '';
  const email = document.getElementById('email').value.trim();
  const role = roleSelect.value;
  const referralCode = document.getElementById('referralCode').value.trim();
  const otp = document.getElementById('otp').value.trim();
  const password = document.getElementById('password').value;

  try {
    const data = await request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, role, referralCode, otp, password }),
    });

    saveToken(data.token);
    window.location.href = 'dashboard.html';
  } catch (error) {
    signupMessage.textContent = error.message;
  }
}

roleSelect.addEventListener('change', updateReferralVisibility);
sendOtpBtn.addEventListener('click', sendOtp);
verifyOtpBtn.addEventListener('click', verifyOtp);
updateReferralVisibility();
