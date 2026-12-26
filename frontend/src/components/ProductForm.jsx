import { useEffect, useState } from 'react';
import { getPriceAdvice } from '../services/aiApi';

const INITIAL_FORM = {
  nama: '',
  kategori: 'Elektronik',
  harga: '',
  kondisi: 'Mulus (Like New)',
  lokasi: '',
  bisaCod: true,
  gambar: '',
};

function formatRupiah(value) {
  return Number(value).toLocaleString('id-ID');
}

function formatRupiahInput(value) {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .replace(/^0+(?=\d)/, '');
  if (!digits) {
    return '';
  }
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function getStatusBadgeClass(status) {
  if (status === 'Murah') {
    return 'bg-blue-50 text-blue-700 border-blue-200';
  }
  if (status === 'Wajar') {
    return 'bg-green-50 text-green-700 border-green-200';
  }
  if (status === 'Tinggi') {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-gray-100 text-gray-700 border-gray-200';
}

export default function ProductForm({ onSaveProduct, editingProduct, onCancelEdit }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [catatanMinus, setCatatanMinus] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState(null);

  useEffect(() => {
    if (editingProduct) {
      const kondisiAwal =
        editingProduct.kondisi === 'Minus'
          ? 'Ada Minus'
          : editingProduct.kondisi || 'Mulus (Like New)';

      const hargaAwal =
        editingProduct.harga !== undefined &&
        editingProduct.harga !== null &&
        editingProduct.harga !== '' &&
        Number.isFinite(Number(editingProduct.harga))
          ? String(Math.round(Number(editingProduct.harga)))
          : '';

      setFormData({
        nama: editingProduct.nama || '',
        kategori: editingProduct.kategori || 'Elektronik',
        harga: hargaAwal,
        kondisi: kondisiAwal,
        lokasi: editingProduct.lokasi || '',
        bisaCod: editingProduct.bisaCod ?? true,
        gambar: editingProduct.gambar || '',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setErrorMsg('');
    setCatatanMinus('');
    setAiError('');
    setAiResult(null);
  }, [editingProduct]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === 'harga') {
      const rawDigits = value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      setFormData((prev) => ({
        ...prev,
        harga: rawDigits,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleCheckPrice = async () => {
    setAiError('');
    setAiResult(null);

    const namaBersih = formData.nama.trim();
    if (namaBersih.length < 3) {
      setAiError('Isi nama barang minimal 3 karakter sebelum cek harga.');
      return;
    }

    const payload = {
      nama: namaBersih,
      kategori: formData.kategori,
      kondisi: formData.kondisi,
    };

    const hargaText = String(formData.harga ?? '').trim();
    if (hargaText !== '') {
      const hargaAngka = Number(hargaText);
      if (!Number.isFinite(hargaAngka)) {
        setAiError('Harga rencana harus berupa angka yang valid.');
        return;
      }
      payload.hargaRencana = hargaAngka;
    }

    const catatanBersih = catatanMinus.trim();
    if (catatanBersih !== '') {
      payload.catatanMinus = catatanBersih;
    }

    try {
      setAiLoading(true);
      const data = await getPriceAdvice(payload);
      setAiResult(data);
    } catch (err) {
      if (err.status === 401) {
        setAiError('Sesi login tidak valid atau telah berakhir. Silakan login kembali.');
      } else {
        setAiError(err.message || 'Gagal menghubungi layanan AI.');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplySuggestedPrice = () => {
    if (!aiResult || aiResult.menggunakanFallback || aiResult.hargaSaran <= 0) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      harga: String(Math.round(Number(aiResult.hargaSaran))),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const payload = {
      nama: formData.nama.trim(),
      kategori: formData.kategori,
      harga: Number(formData.harga),
      kondisi: formData.kondisi,
      lokasi: formData.lokasi.trim(),
      bisaCod: Boolean(formData.bisaCod),
      gambar:
        formData.gambar.trim() ||
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80',
    };

    try {
      setSubmitting(true);
      await onSaveProduct(payload);
      setFormData(INITIAL_FORM);
      setCatatanMinus('');
      setAiError('');
      setAiResult(null);
    } catch (err) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat menyimpan data.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="mb-6">
        <label className="block font-medium text-sm mb-2">URL Foto Barang (Opsional)</label>
        <input
          type="text"
          name="gambar"
          value={formData.gambar}
          onChange={handleChange}
          placeholder="https://contoh.com/foto-barang.jpg (kosongkan untuk foto default)"
          className="w-full p-3 border border-bdr rounded-lg focus:outline-none focus:border-primary text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block font-medium text-sm mb-2">Nama Barang</label>
          <input
            type="text"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
            placeholder="Contoh: Lensa Canon 50mm"
            className="w-full p-3 border border-bdr rounded-lg focus:outline-none focus:border-primary"
            required
          />
        </div>
        <div>
          <label className="block font-medium text-sm mb-2">Kategori</label>
          <select
            name="kategori"
            value={formData.kategori}
            onChange={handleChange}
            className="w-full p-3 border border-bdr rounded-lg bg-white focus:outline-none focus:border-primary"
          >
            <option value="Elektronik">Elektronik</option>
            <option value="Fashion">Fashion</option>
            <option value="Furnitur">Furnitur</option>
            <option value="Hobi & Koleksi">Hobi & Koleksi</option>
          </select>
        </div>
        <div>
          <label className="block font-medium text-sm mb-2">Harga (Rp)</label>
          <input
            type="text"
            inputMode="numeric"
            name="harga"
            value={formatRupiahInput(formData.harga)}
            onChange={handleChange}
            placeholder="Contoh: 1.500.000"
            className="w-full p-3 border border-bdr rounded-lg focus:outline-none focus:border-primary"
            required
          />
        </div>
        <div>
          <label className="block font-medium text-sm mb-2">Kondisi Barang</label>
          <select
            name="kondisi"
            value={formData.kondisi}
            onChange={handleChange}
            className="w-full p-3 border border-bdr rounded-lg bg-white focus:outline-none focus:border-primary"
          >
            <option value="Mulus (Like New)">Mulus (Like New)</option>
            <option value="Bekas Baik">Bekas Baik</option>
            <option value="Ada Minus">Ada Minus</option>
          </select>
        </div>
      </div>

      <div className="border border-bdr rounded-lg p-4 mb-4 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <div>
            <p className="font-medium text-sm">Cek Harga Wajar (AI Price Advisor)</p>
            <p className="text-xs text-graytxt">
              Opsional: minta saran harga dan poin cek COD sebelum memposting barang.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCheckPrice}
            disabled={aiLoading}
            className="bg-secondary text-primary border border-bdr px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition disabled:opacity-50 shrink-0"
          >
            {aiLoading ? 'Menganalisis...' : 'Cek Harga Wajar'}
          </button>
        </div>

        <input
          type="text"
          value={catatanMinus}
          onChange={(e) => setCatatanMinus(e.target.value)}
          maxLength={400}
          placeholder="Catatan minus / kelengkapan untuk AI (opsional, misal: dus hilang)"
          className="w-full p-2.5 border border-bdr rounded-lg focus:outline-none focus:border-primary text-sm"
        />

        {aiError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg mt-3 text-xs">
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="bg-secondary border border-bdr rounded-lg p-3 mt-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="font-bold text-primary">
                {aiResult.menggunakanFallback
                  ? 'Validasi cadangan aktif'
                  : `Estimasi: Rp ${formatRupiah(aiResult.hargaMin)} - Rp ${formatRupiah(aiResult.hargaMax)}`}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(aiResult.statusHarga)}`}
              >
                {aiResult.statusHarga}
              </span>
            </div>

            {!aiResult.menggunakanFallback && aiResult.hargaSaran > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="text-xs text-graytxt">
                  Saran harga:{' '}
                  <span className="font-bold text-primary">
                    Rp {formatRupiah(aiResult.hargaSaran)}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleApplySuggestedPrice}
                  className="bg-primary text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-800 transition"
                >
                  Terapkan Harga Saran
                </button>
              </div>
            )}

            <p className="text-xs text-graytxt mb-2">{aiResult.alasanSingkat}</p>

            {Array.isArray(aiResult.poinCekCod) && aiResult.poinCekCod.length > 0 && (
              <ul className="list-disc list-inside text-xs text-graytxt space-y-1 mb-2">
                {aiResult.poinCekCod.map((poin, index) => (
                  <li key={`${index}-${poin}`}>{poin}</li>
                ))}
              </ul>
            )}

            <p className="text-[11px] text-graytxt">{aiResult.catatanValidasi}</p>
          </div>
        )}
      </div>

      <div className="mb-4">
        <label className="block font-medium text-sm mb-2">Lokasi COD (Meet-up)</label>
        <input
          type="text"
          name="lokasi"
          value={formData.lokasi}
          onChange={handleChange}
          placeholder="Contoh: Jakarta Selatan, Kebayoran Baru"
          className="w-full p-3 border border-bdr rounded-lg focus:outline-none focus:border-primary"
          required
        />
      </div>

      <div className="bg-secondary p-4 rounded-lg flex items-center gap-3 mb-6">
        <input
          id="bisaCod"
          type="checkbox"
          name="bisaCod"
          checked={formData.bisaCod}
          onChange={handleChange}
          className="w-5 h-5 accent-primary cursor-pointer"
        />
        <label htmlFor="bisaCod" className="text-primary font-medium text-sm cursor-pointer">
          Aktifkan COD (Pembeli bisa ketemuan langsung)
        </label>
      </div>

      <div className="flex gap-3">
        {editingProduct && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="w-1/3 border border-bdr text-graytxt py-3 rounded-lg font-bold hover:bg-gray-50 transition"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 bg-primary text-white py-3 rounded-lg font-bold hover:bg-blue-800 transition disabled:opacity-50"
        >
          {submitting
            ? 'Menyimpan...'
            : editingProduct
              ? 'Simpan Perubahan'
              : 'Posting Barang'}
        </button>
      </div>
    </form>
  );
}