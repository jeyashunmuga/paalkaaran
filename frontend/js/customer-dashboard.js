import { logoutAndRedirect, getProfile } from './auth.js';
import { request } from './api.js';

const purchaseForm = document.getElementById('purchaseForm');
const purchaseHistory = document.getElementById('purchaseHistory');
const unpaidTotal = document.getElementById('unpaidTotal');
const announcementsContainer = document.getElementById('announcements');
const paymentStatus = document.getElementById('paymentStatus');
const payBtn = document.getElementById('payBtn');
const logoutBtn = document.getElementById('logoutBtn');

let currentUnpaidTotal = 0;

function buildPurchaseCard(purchase) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.innerHTML = `
    <p><strong>Date:</strong> ${purchase.purchase_date}</p>
    <p><strong>Litres:</strong> ${purchase.litres}</p>
    <p><strong>Amount:</strong> ₹${purchase.total_amount}</p>
    <p><strong>Status:</strong> ${purchase.is_paid ? 'Paid' : 'Unpaid'}</p>
  `;
  return card;
}

function formatDateTime(value) {
  if (!value) {
    return 'Unknown date';
  }

  const date = new Date(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildAnnouncementCard(announcement) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.innerHTML = `
    <p><strong>${announcement.title}</strong></p>
    <p>${announcement.message}</p>
    <p class="muted">${formatDateTime(announcement.created_at)}</p>
  `;
  return card;
}

async function loadPurchases() {
  try {
    const data = await request('/purchases/my-purchases');
    purchaseHistory.innerHTML = '';
    let unpaidSum = 0;

    data.purchases.forEach((purchase) => {
      purchaseHistory.appendChild(buildPurchaseCard(purchase));
      if (!purchase.is_paid) {
        unpaidSum += Number(purchase.total_amount);
      }
    });

    unpaidTotal.textContent = `₹${unpaidSum.toFixed(2)}`;
    currentUnpaidTotal = unpaidSum;
    payBtn.disabled = unpaidSum <= 0;
    paymentStatus.textContent = unpaidSum > 0 ? 'You have an unpaid amount ready for payment.' : 'No unpaid amount available.';
  } catch (error) {
    purchaseHistory.innerHTML = `<p class="error">${error.message}</p>`;
    paymentStatus.textContent = 'Unable to calculate unpaid total.';
  }
}

async function handlePayment() {
  if (currentUnpaidTotal <= 0) {
    alert('No unpaid amount to pay.');
    return;
  }

  try {
    await request('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ amount: currentUnpaidTotal }),
    });

    paymentStatus.textContent = 'Payment request sent to your milkman. Waiting for confirmation.';
    alert('Payment request sent to milkman.');
    await loadPurchases();
  } catch (error) {
    alert(error.message);
  }
}

async function loadAnnouncements() {
  try {
    const data = await request('/announcements/milkman-announcements');
    announcementsContainer.innerHTML = '';

    data.announcements.forEach((announcement) => {
      announcementsContainer.appendChild(buildAnnouncementCard(announcement));
    });
  } catch (error) {
    announcementsContainer.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

async function handlePurchaseSubmit(event) {
  event.preventDefault();
  const litres = Number(document.getElementById('litres').value);
  const purchaseDate = document.getElementById('purchaseDate').value;

  try {
    await request('/purchases/add', {
      method: 'POST',
      body: JSON.stringify({ litres, purchaseDate }),
    });
    purchaseForm.reset();
    loadPurchases();
  } catch (error) {
    alert(error.message);
  }
}

async function init() {
  try {
    await getProfile();
    await loadPurchases();
    await loadAnnouncements();
  } catch (error) {
    logoutAndRedirect();
  }
}

purchaseForm.addEventListener('submit', handlePurchaseSubmit);
payBtn.addEventListener('click', handlePayment);
logoutBtn.addEventListener('click', logoutAndRedirect);
init();
