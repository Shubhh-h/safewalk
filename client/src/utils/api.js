// Shared API client for SafeWalk.
// Set VITE_API_BASE_URL to the deployed backend origin in Vercel.
// Leave it empty for local development when using the Vite proxy.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  return response;
}
