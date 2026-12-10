const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detailText = Array.isArray(payload.details) ? ` (${payload.details.join(', ')})` : '';
    throw new Error(`${payload.error || 'Request failed'}${detailText}`);
  }
  return payload;
}

export function fetchGroups() {
  return request('/groups');
}

export function createGroup(body) {
  return request('/groups', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function addExpense(groupId, body) {
  return request(`/groups/${groupId}/expenses`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function deleteExpense(groupId, expenseId) {
  return request(`/groups/${groupId}/expenses/${expenseId}`, {
    method: 'DELETE',
  });
}

export function recordSettlement(groupId, body) {
  return request(`/groups/${groupId}/settlements`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
