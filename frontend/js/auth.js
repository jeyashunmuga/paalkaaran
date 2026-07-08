import { removeToken, request } from './api.js';

export async function getProfile() {
  return request('/auth/profile');
}

export function logoutAndRedirect() {
  removeToken();
  window.location.href = '../index.html';
}

