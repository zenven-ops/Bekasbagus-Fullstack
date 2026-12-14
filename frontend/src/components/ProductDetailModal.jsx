import { useEffect, useState } from 'react';

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  isLoggedIn,
  onRequireAuth,
}) {
  const [metode, setMetode] = useState('cod');
  const [pesanCod, setPesanCod] = useState('');
  const [alamatKirim, setAlamatKirim] = useState('');
  const [kurir, setKurir] = useState('J&T Express');
  const [konfirmasiSukses, setKonfirmasiSukses] = useState('');

  useEffect(() => {
    if (product) {
      setMetode(product.bisaCod ? 'cod' : 'reguler');
      setPesanCod(
        `Halo kak, barang "${product.nama}" masih ada? Bisa ketemuan COD di area ${product.lokasi}?`
      );
      setAlamatKirim('');
      setKonfirmasiSukses('');
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleKirimTransaksi = (e) => {
    e.preventDefault();

    if (!isLoggedIn) {
      onRequireAuth();
      return;
    }

    if (metode === 'cod') {
      setKonfirmasiSukses(
        `Pesan COD terkirim ke penjual untuk titik temu di ${product.lokasi}: "${pesanCod}"`
      );
    } else {
      setKonfirmasiSukses(
        `Pesanan pengiriman reguler (${kurir}) dari ${product.lokasi} ke alamat "${alamatKirim}" berhasil dibuat.`
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-xl bg-white border border-bdr shadow-xl overflow-hidden my-8">
        <div className="flex items-center justify-between border-b border-bdr px-6 py-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-secondary px-2.5 py-1 rounded">
            {product.kategori}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-graytxt hover:bg-gray-100 hover:text-dark transition"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          <div className="flex flex-col">
            <div className="h-60 w-full overflow-hidden rounded-lg bg-lightbg border border-bdr">
              <img
                src={product.gambar}
                alt={product.nama}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-4 rounded-lg border border-bdr bg-lightbg p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-graytxt">Lokasi Barang</span>
                <span className="font-semibold text-dark">{product.lokasi}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-graytxt">Kondisi</span>
                <span className="font-semibold text-dark">{product.kondisi}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-graytxt">Opsi COD</span>
                <span className="font-semibold text-primary">
                  {product.bisaCod ? `Tersedia (${product.lokasi})` : 'Hanya Kirim Kurir'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-dark">{product.nama}</h2>
            <p className="mt-1 text-2xl font-bold text-primary">
              Rp {Number(product.harga).toLocaleString('id-ID')}
            </p>

            <div className="mt-4 grid grid-cols-2 rounded-lg bg-gray-100 p-1 text-xs font-semibold">
              <button
                type="button"
                disabled={!product.bisaCod}
                onClick={() => {
                  setMetode('cod');
                  setKonfirmasiSukses('');
                }}
                className={`rounded-md py-2 transition ${
                  metode === 'cod'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-graytxt hover:text-dark disabled:opacity-40'
                }`}
              >
                Ketemuan COD
              </button>
              <button
                type="button"
                onClick={() => {
                  setMetode('reguler');
                  setKonfirmasiSukses('');
                }}
                className={`rounded-md py-2 transition ${
                  metode === 'reguler'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-graytxt hover:text-dark'
                }`}
              >
                Pengiriman Reguler
              </button>
            </div>

            {konfirmasiSukses ? (
              <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-xs text-green-800 space-y-2">
                <p className="font-semibold">Permintaan Berhasil Diproses!</p>
                <p>{konfirmasiSukses}</p>
                <button
                  type="button"
                  onClick={() => setKonfirmasiSukses('')}
                  className="mt-2 inline-block font-semibold text-primary underline"
                >
                  Ubah Pesan / Metode
                </button>
              </div>
            ) : (
              <form onSubmit={handleKirimTransaksi} className="mt-4 space-y-3 flex-1 flex flex-col">
                {metode === 'cod' ? (
                  <>
                    <div className="rounded-lg bg-secondary/70 p-3 text-xs text-primary">
                      Ketemuan langsung di sekitar <strong>{product.lokasi}</strong>. Cek fisik barang terlebih dahulu sebelum membayar tunai/transfer di tempat.
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-dark">
                        Pesan Janji Ketemuan ke Penjual
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={pesanCod}
                        onChange={(e) => setPesanCod(e.target.value)}
                        className="w-full rounded-lg border border-bdr p-2.5 text-xs focus:border-primary focus:outline-none"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-lg bg-gray-50 border border-bdr p-3 text-xs text-graytxt">
                      Dikirim dari <strong className="text-dark">{product.lokasi}</strong> menggunakan ekspedisi pilihanmu.
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-dark">
                        Pilih Jasa Pengiriman
                      </label>
                      <select
                        value={kurir}
                        onChange={(e) => setKurir(e.target.value)}
                        className="w-full rounded-lg border border-bdr p-2 text-xs focus:border-primary focus:outline-none"
                      >
                        <option value="J&T Express">J&T Express (Estimasi 2-3 hari)</option>
                        <option value="JNE Reguler">JNE Reguler (Estimasi 2-4 hari)</option>
                        <option value="SiCepat">SiCepat REG (Estimasi 2-3 hari)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-dark">
                        Alamat Lengkap Penerima
                      </label>
                      <textarea
                        rows={2}
                        required
                        placeholder="Masukkan jalan, kecamatan, kota tujuan..."
                        value={alamatKirim}
                        onChange={(e) => setAlamatKirim(e.target.value)}
                        className="w-full rounded-lg border border-bdr p-2.5 text-xs focus:border-primary focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="mt-auto w-full rounded-lg bg-primary py-2.5 text-xs font-semibold text-white hover:opacity-90 transition"
                >
                  {metode === 'cod'
                    ? 'Kirim Pesan COD ke Penjual'
                    : 'Buat Pesanan Pengiriman'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}