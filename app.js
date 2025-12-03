'use strict';

let bookings = JSON.parse(localStorage.getItem('carRentalBookings')) || [];
let users = JSON.parse(localStorage.getItem('carRentalUsers')) || [];
let currentUser = '';
let currentUserType = '';

// ensure default admin exists
(function ensureAdmin(){
  if (!users.find(u => u.username === 'admin')) {
    users.push({
      username: 'admin',
      email: 'admin@carrental.com',
      password: 'admin',
      phone: '',
      employeeId: 'ADM001',
      type: 'admin',
      registrationDate: new Date().toISOString().split('T')[0]
    });
    localStorage.setItem('carRentalUsers', JSON.stringify(users));
  }
})();

function saveBookings() {
  localStorage.setItem('carRentalBookings', JSON.stringify(bookings));
}

function saveUsers() {
  localStorage.setItem('carRentalUsers', JSON.stringify(users));
}

function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

function showNotification(message, type = 'success') {
  if (window.NotificationUI) { NotificationUI(message, type); return; }
  // fallback simple toast
  const id = 'global-notif';
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.style.position = 'fixed';
    el.style.right = '20px';
    el.style.top = '20px';
    el.style.padding = '12px 18px';
    el.style.borderRadius = '6px';
    el.style.zIndex = 9999;
    el.style.color = '#fff';
    el.style.fontWeight = '600';
    document.body.appendChild(el);
  }
  el.style.background = type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#27ae60';
  el.innerText = message;
  el.style.opacity = '1';
  setTimeout(()=> { el.style.opacity = '0'; }, 3000);
}

function NotificationUI(message, type) {
  // lightweight reusable toast
  let el = document.getElementById('notif-ui');
  if (!el) {
    el = document.createElement('div');
    el.id = 'notif-ui';
    document.body.appendChild(el);
    el.style.position = 'fixed';
    el.style.right = '20px';
    el.style.top = '20px';
    el.style.padding = '12px 18px';
    el.style.borderRadius = '6px';
    el.style.zIndex = 9999;
    el.style.color = '#fff';
    el.style.fontWeight = '600';
  }
  el.style.background = type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#27ae60';
  el.innerText = message;
  el.style.opacity = '1';
  setTimeout(()=> el.style.opacity = '0', 3000);
}

/* Registration & Login */
function customerRegister({ username, email, password, confirmPassword, phone = '' } = {}) {
  if (!username || !email || !password || !confirmPassword) { showNotification('Fill required fields','error'); return false; }
  if (password !== confirmPassword) { showNotification('Passwords do not match','error'); return false; }
  if (users.find(u => u.username === username)) { showNotification('Username exists','error'); return false; }
  if (users.find(u => u.email === email)) { showNotification('Email exists','error'); return false; }

  const newUser = { username, email, password, phone, type: 'customer', registrationDate: new Date().toISOString().split('T')[0] };
  users.push(newUser);
  saveUsers();
  showNotification('Account created — please login','success');
  return true;
}

function adminRegister({ username, email, password, confirmPassword, employeeId } = {}) {
  if (!username || !email || !password || !confirmPassword || !employeeId) { showNotification('Fill required fields','error'); return false; }
  if (password !== confirmPassword) { showNotification('Passwords do not match','error'); return false; }
  if (users.find(u => u.username === username)) { showNotification('Username exists','error'); return false; }
  if (users.find(u => u.email === email)) { showNotification('Email exists','error'); return false; }

  const newUser = { username, email, password, employeeId, type: 'admin', registrationDate: new Date().toISOString().split('T')[0] };
  users.push(newUser);
  saveUsers();
  showNotification('Admin account created — please login','success');
  return true;
}

function customerLogin(username, password) {
  const user = users.find(u => u.username === username && u.password === password && u.type === 'customer');
  if (user) {
    currentUser = user.username;
    currentUserType = user.type;
    localStorage.setItem('carRentalCurrentUser', JSON.stringify({ username: currentUser, type: currentUserType }));
    showNotification(`Welcome, ${currentUser}`,'success');
    window.location.href = 'index.html';
    return true;
  }
  showNotification('Invalid credentials','error');
  return false;
}

function adminLogin(username, password) {
  const user = users.find(u => u.username === username && u.password === password && u.type === 'admin');
  if (user) {
    currentUser = user.username;
    currentUserType = user.type;
    localStorage.setItem('carRentalCurrentUser', JSON.stringify({ username: currentUser, type: currentUserType }));
    showNotification('Welcome, Administrator','success');
    window.location.href = 'index.html';
    return true;
  }
  showNotification('Invalid admin credentials','error');
  return false;
}

function loadCurrentUser() {
  const cu = JSON.parse(localStorage.getItem('carRentalCurrentUser'));
  if (cu) { currentUser = cu.username; currentUserType = cu.type; }
  else { currentUser = ''; currentUserType = ''; }
}

/* Booking creation used by booking.html */
function createBooking(bookingData = {}) {
  loadCurrentUser();
  if (!currentUser) { showNotification('Please login before booking','error'); return false; }
  bookingData.id = generateId();
  bookingData.user = currentUser;
  bookingData.bookingDate = new Date().toISOString().split('T')[0];
  bookings.push(bookingData);
  saveBookings();
  showNotification('Booking confirmed','success');
  return true;
}

/* Header nav rendering */
function renderHeaderNav() {
  loadCurrentUser();
  const adminLink = document.getElementById('adminLink');
  const mainNav = document.getElementById('mainNav');
  const authNav = document.getElementById('authNav');
  if (mainNav) {
    if (currentUser) mainNav.style.display = 'flex';
    else mainNav.style.display = 'none';
  }
  if (authNav) authNav.style.display = currentUser ? 'none' : 'block';
  if (adminLink) adminLink.style.display = currentUserType === 'admin' ? 'inline' : 'none';
}

/* Expose functions globally for inline handlers in pages */
window.customerRegister = customerRegister;
window.customerLogin = customerLogin;
window.adminRegister = adminRegister;
window.adminLogin = adminLogin;
window.createBooking = createBooking;
window.loadCurrentUser = loadCurrentUser;
window.renderHeaderNav = renderHeaderNav;
window.saveBookings = saveBookings;
window.saveUsers = saveUsers;
window.showNotification = showNotification;

console.log(JSON.parse(localStorage.getItem('carRentalUsers')));