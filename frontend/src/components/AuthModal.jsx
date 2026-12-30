import { useState } from 'react';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') ||
  'http://localhost:3000';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const resetForm = () => {
    setNama('');
    setEmail('');
    setPassword('');
    setError('');
    setSuccessMsg('');
  };

  const switchMode = (loginMode) => {
    setIsLoginMode(loginMode);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    const endpoint = isLoginMode
      ? `${API_BASE_URL}/auth/login`
      : `${API_BASE_URL}/auth/register`;

    const payload = isLoginMode
      ? { email, password }
      : { nama, email, password };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Terjadi kesalahan autentikasi.';
        throw new Error(message);
      }

      if (isLoginMode) {
        localStorage.setItem('bekasbagus_token', data.accessToken);
        localStorage.setItem('bekasbagus_user', JSON.stringify(data.user));
        onAuthSuccess(data.accessToken, data.user);
        resetForm();
        onClose();
      } else {
        setSuccessMsg('Registrasi berhasil! Silakan masuk dengan akun Anda.');
        setIsLoginMode(true);
        setPassword('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-blue-950">
            {isLoginMode ? 'Masuk ke Bekasbagus' : 'Daftar Akun Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-gray-500 hover:bg-gray-100"
          >
            ✕
          </button>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => switchMode(true)}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              isLoginMode
                ? 'bg-white text-blue-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => switchMode(false)}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              !isLoginMode
                ? 'bg-white text-blue-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Daftar
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginMode && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Steven Taufik"
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-900 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {loading
              ? 'Memproses...'
              : isLoginMode
                ? 'Masuk Sekarang'
                : 'Buat Akun'}
          </button>
        </form>
      </div>
    </div>
  );
}