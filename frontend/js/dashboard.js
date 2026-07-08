import { getProfile } from './auth.js';

async function init() {
  try {
    const data = await getProfile();
    if (data.user.role === 'customer') {
      window.location.href = 'customer-dashboard.html';
    } else if (data.user.role === 'milkman') {
      window.location.href = 'milkman-dashboard.html';
    } else {
      window.location.href = '../index.html';
    }
  } catch (error) {
    window.location.href = '../pages/login.html';
  }
}

init();
