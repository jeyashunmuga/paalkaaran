import { logoutAndRedirect, getProfile } from './auth.js';
import { request } from './api.js';

const referralCodeElement = document.getElementById('referralCode');
const priceForm = document.getElementById('priceForm');
const announcementForm = document.getElementById('announcementForm');
const customerPurchases = document.getElementById('customerPurchases');
const logoutBtn = document.getElementById('logoutBtn');

function buildCustomerPurchaseCard(purchase) {
  const card = document.createElement('div');
  card.className = 'item-card';
  card.innerHTML = `
    <p><strong>Customer ID:</strong> ${purchase.customer_id}</p>
    <p><strong>Date:</strong> ${purchase.purchase_date}</p>
    <p><strong>Litres:</strong> ${purchase.litres}</p>
    <p><strong>Total:</strong> ₹${purchase.total_amount}</p>
    <p><strong>Status:</strong> ${purchase.is_paid ? 'Paid' : 'Unpaid'}</p>
    <button class="button button-small" data-purchaseid="${purchase.id}">${purchase.is_paid ? 'Paid' : 'Mark Paid'}</button>
  `;

  const button = card.querySelector('button');
  button.addEventListener('click', async () => {
    if (purchase.is_paid) {
      return;
    }

    try {
      await request(`/purchases/${purchase.id}/paid`, {
        method: 'PUT',
      });
      loadCustomerPurchases();
    } catch (error) {
      alert(error.message);
    }
  });

  return card;
}

async function loadMilkmanProfile() {
  try {
    const data = await request('/milkman/profile');
    referralCodeElement.textContent = data.milkman.referral_code || 'Not available';
    document.getElementById('pricePerLitre').value = data.milkman.price_per_litre || '';
  } catch (error) {
    referralCodeElement.textContent = 'Failed to load profile';
  }
}

async function loadCustomerPurchases() {
  try {
    const data = await request('/purchases/milkman-customers');
    customerPurchases.innerHTML = '';
    data.purchases.forEach((purchase) => {
      customerPurchases.appendChild(buildCustomerPurchaseCard(purchase));
    });
  } catch (error) {
    customerPurchases.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

async function handlePriceSubmit(event) {
  event.preventDefault();
  const pricePerLitre = Number(document.getElementById('pricePerLitre').value);

  try {
    await request('/milkman/set-price', {
      method: 'POST',
      body: JSON.stringify({ pricePerLitre }),
    });
    alert('Price updated');
  } catch (error) {
    alert(error.message);
  }
}

async function handleAnnouncementSubmit(event) {
  event.preventDefault();
  const title = document.getElementById('title').value.trim();
  const message = document.getElementById('message').value.trim();

  try {
    await request('/announcements/create', {
      method: 'POST',
      body: JSON.stringify({ title, message }),
    });
    announcementForm.reset();
    alert('Announcement posted');
  } catch (error) {
    alert(error.message);
  }
}

async function init() {
  try {
    await getProfile();
    await loadMilkmanProfile();
    await loadCustomerPurchases();
  } catch (error) {
    logoutAndRedirect();
  }
}

priceForm.addEventListener('submit', handlePriceSubmit);
announcementForm.addEventListener('submit', handleAnnouncementSubmit);
logoutBtn.addEventListener('click', logoutAndRedirect);
init();
