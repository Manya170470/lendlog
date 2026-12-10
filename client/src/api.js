async function request(path = '', { method = 'GET', body } = {}) {
  const res = await fetch(`/api/items${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error('Cannot reach the server. Check that the API is running.');
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error ?? 'The request failed. Try again.');
  return data;
}

export const api = {
  list: (status, q) => request(`?${new URLSearchParams({ status, q })}`),
  create: (item) => request('', { method: 'POST', body: item }),
  checkout: (id, loan) => request(`/${id}/checkout`, { method: 'POST', body: loan }),
  giveBack: (id) => request(`/${id}/return`, { method: 'POST' }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
