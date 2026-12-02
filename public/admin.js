const TOKEN_KEY = 'rlh_admin_token';

const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const refreshBtn = document.getElementById('refreshBtn');
const appointmentsBody = document.getElementById('appointmentsBody');

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

function showDashboard(show) {
  loginView.classList.toggle('hidden', show);
  dashboardView.classList.toggle('hidden', !show);
  logoutBtn.classList.toggle('hidden', !show);
}

async function apiFetch(url, options = {}) {
  const token = getToken();
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  if (res.status === 401) {
    setToken('');
    showDashboard(false);
    throw new Error('Session expired. Please sign in again.');
  }
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

function updateStats(allItems) {
  document.getElementById('statTotal').textContent = allItems.length;
  document.getElementById('statPending').textContent = allItems.filter(a => a.status === 'Pending').length;
  document.getElementById('statConfirmed').textContent = allItems.filter(a => a.status === 'Confirmed').length;
  document.getElementById('statCompleted').textContent = allItems.filter(a => a.status === 'Completed').length;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadAppointments() {
  try {
    const allData = await apiFetch('/api/appointments');
    updateStats(allData.appointments);

    const params = new URLSearchParams();
    if (statusFilter.value !== 'All') params.set('status', statusFilter.value);
    if (searchInput.value.trim()) params.set('search', searchInput.value.trim());

    const filteredData = params.toString()
      ? await apiFetch(`/api/appointments?${params.toString()}`)
      : allData;

    renderRows(filteredData.appointments);
  } catch (err) {
    console.error(err);
  }
}

function renderRows(items) {
  document.getElementById('countLabel').textContent = `Showing ${items.length} appointment(s)`;
  appointmentsBody.innerHTML = '';

  if (!items.length) {
    appointmentsBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">
          No appointments match your current filter.
        </td>
      </tr>
    `;
    return;
  }

  items.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHtml(item.id)}</strong></td>
      <td>
        <strong>${escapeHtml(item.patientName)}</strong><br />
        <span style="color: var(--text-muted); font-size: 0.84rem;">
          ${escapeHtml(item.phone)}
          ${item.age ? ` • ${escapeHtml(item.age)}y` : ''}
          ${item.gender ? ` • ${escapeHtml(item.gender)}` : ''}
        </span>
        ${item.notes ? `<div style="margin-top: 4px; font-size: 0.82rem; color: var(--text-muted);">“${escapeHtml(item.notes)}”</div>` : ''}
      </td>
      <td>
        <strong>${escapeHtml(item.department)}</strong><br />
        <span style="color: var(--text-muted); font-size: 0.84rem;">${escapeHtml(item.doctor)}</span>
      </td>
      <td>
        <strong>${escapeHtml(item.date)}</strong><br />
        <span style="color: var(--text-muted); font-size: 0.84rem;">${escapeHtml(item.timeSlot)} • ${escapeHtml(item.visitType)}</span>
      </td>
      <td><span class="pill pill-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span></td>
      <td>
        <div class="action-row">
          ${item.status !== 'Confirmed' ? `<button class="btn btn-primary btn-sm" data-action="status" data-id="${escapeHtml(item.id)}" data-value="Confirmed">Confirm</button>` : ''}
          ${item.status !== 'Completed' ? `<button class="btn btn-outline btn-sm" data-action="status" data-id="${escapeHtml(item.id)}" data-value="Completed">Complete</button>` : ''}
          ${item.status !== 'Cancelled' ? `<button class="btn btn-outline btn-sm" data-action="status" data-id="${escapeHtml(item.id)}" data-value="Cancelled">Cancel</button>` : ''}
          <button class="btn btn-accent btn-sm" data-action="delete" data-id="${escapeHtml(item.id)}">Delete</button>
        </div>
      </td>
    `;
    appointmentsBody.appendChild(tr);
  });
}

appointmentsBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  try {
    if (action === 'status') {
      await apiFetch(`/api/appointments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: btn.dataset.value })
      });
    } else if (action === 'delete') {
      if (!confirm(`Delete appointment ${id}?`)) return;
      await apiFetch(`/api/appointments/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    }
    await loadAppointments();
  } catch (err) {
    alert(err.message);
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');
  try {
    const passcode = document.getElementById('passcode').value;
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Invalid passcode');
    }
    setToken(data.token);
    showDashboard(true);
    await loadAppointments();
  } catch (err) {
    loginError.textContent = err.message;
    loginError.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', () => {
  setToken('');
  showDashboard(false);
});

refreshBtn.addEventListener('click', loadAppointments);
searchInput.addEventListener('input', loadAppointments);
statusFilter.addEventListener('change', loadAppointments);

document.addEventListener('DOMContentLoaded', () => {
  if (getToken()) {
    showDashboard(true);
    loadAppointments();
  } else {
    showDashboard(false);
  }
});
