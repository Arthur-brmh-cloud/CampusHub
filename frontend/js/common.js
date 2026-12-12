// common.js
// Small helper functions shared by every page.

// ---------- Who is logged in? ----------
// After login we keep the user (and token) in sessionStorage.
// sessionStorage is cleared when the browser tab is closed.

function saveLogin(token, user) {
  sessionStorage.setItem('token', token);
  sessionStorage.setItem('currentUser', JSON.stringify(user));
}

function getCurrentUser() {
  const text = sessionStorage.getItem('currentUser');
  if (text === null) {
    return null;
  }
  return JSON.parse(text);
}

// Call this at the top of each dashboard page.
// If nobody is logged in, or it is the wrong role, go back to login.
// Returns the user if everything is fine, otherwise null.
function requireRole(role) {
  const user = getCurrentUser();
  if (user === null || user.role !== role) {
    window.location.href = 'index.html';
    return null;
  }
  document.getElementById('userName').textContent = user.fullName;
  return user;
}

function logout() {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

// Which page does each role start on?
function dashboardFor(role) {
  if (role === 'ADMIN') return 'admin.html';
  if (role === 'LECTURER') return 'lecturer.html';
  return 'student.html';
}

// ---------- Showing things on the page ----------

// Shows a message in an element. isError = true makes it red.
function showMessage(elementId, text, isError) {
  const box = document.getElementById(elementId);
  box.textContent = text;
  box.className = isError ? 'message error' : 'message success';
}

function clearMessage(elementId) {
  const box = document.getElementById(elementId);
  box.textContent = '';
  box.className = 'message';
}

// Removes all rows from a table body.
function clearTable(tbodyId) {
  document.getElementById(tbodyId).innerHTML = '';
}

// Adds one row to a table body. "cells" is a list of text values.
// We use textContent (not innerHTML) so text is always shown safely.
function addRow(tbodyId, cells) {
  const tbody = document.getElementById(tbodyId);
  const row = document.createElement('tr');
  for (let i = 0; i < cells.length; i++) {
    const cell = document.createElement('td');
    cell.textContent = cells[i];
    row.appendChild(cell);
  }
  tbody.appendChild(row);
}

// Shows a single "nothing here" row when a table has no data.
function addEmptyRow(tbodyId, columnCount, text) {
  const tbody = document.getElementById(tbodyId);
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = columnCount;
  cell.className = 'empty';
  cell.textContent = text;
  row.appendChild(cell);
  tbody.appendChild(row);
}

// Fills a <select> drop-down. "items" is a list of objects,
// valueKey is the property used as the value, and
// makeLabel is a function that returns the text to show.
function fillSelect(selectId, items, valueKey, makeLabel) {
  const select = document.getElementById(selectId);
  select.innerHTML = '';
  for (let i = 0; i < items.length; i++) {
    const option = document.createElement('option');
    option.value = items[i][valueKey];
    option.textContent = makeLabel(items[i]);
    select.appendChild(option);
  }
}

// ---------- Dates ----------

// "2026-12-20" -> "20/12/2026"
function formatDate(isoDate) {
  const parts = isoDate.split('-');
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

// Today as "YYYY-MM-DD" (the format date inputs use).
function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day;
}

// "PRESENT" -> "Present"
function niceStatus(status) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
