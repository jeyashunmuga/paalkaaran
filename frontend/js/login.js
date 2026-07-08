import { saveToken, request } from './api.js';

const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  loginMessage.textContent = '';

  try {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    saveToken(data.token);
    window.location.href = 'dashboard.html';
  } catch (error) {
    loginMessage.textContent = error.message;
  }
}

loginForm.addEventListener('submit', handleLogin);
