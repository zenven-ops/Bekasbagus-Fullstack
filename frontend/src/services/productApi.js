const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') ||
  'http://localhost:3000';

const API_URL = `${API_BASE_URL}/products`;

function getAuthHeaders(includeJson = false) {
  const token = localStorage.getItem('bekasbagus_token');
  const headers = {};

  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

async function handleResponse(response, defaultErrorMessage) {
  if (!response.ok) {
    let message = defaultErrorMessage;
    try {
      const data = await response.json();
      if (data.message) {
        message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
      }
    } catch {
      message = defaultErrorMessage;
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export async function getAllProducts() {
  const response = await fetch(API_URL);
  return handleResponse(response, 'Gagal memuat data dari server backend.');
}

export async function createProduct(payload) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  return handleResponse(response, 'Gagal menambahkan barang.');
}

export async function updateProduct(id, payload) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  return handleResponse(response, 'Gagal memperbarui barang.');
}

export async function deleteProduct(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false),
  });
  return handleResponse(response, 'Gagal menghapus barang.');
}