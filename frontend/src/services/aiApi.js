const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') ||
  'http://localhost:3000';

const AI_API_URL = `${API_BASE_URL}/ai/price-advisor`;

function getAuthHeaders() {
  const token = localStorage.getItem('bekasbagus_token');
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

export async function getPriceAdvice(payload) {
  const response = await fetch(AI_API_URL, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = 'Gagal mendapatkan estimasi harga dari AI.';
    try {
      const data = await response.json();
      if (data.message) {
        message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
      }
    } catch {
      message = 'Gagal mendapatkan estimasi harga dari AI.';
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response.json();
}