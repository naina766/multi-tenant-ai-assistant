export async function fetcher<T = any>(url: string, options: RequestInit = {}) {
  const response = await fetch(url, {
    cache: 'no-store',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || response.statusText || 'Request failed');
  }

  return data as T;
}
