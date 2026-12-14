import { useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Categories from './components/Categories';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import CaraCOD from './components/CaraCOD';
import AuthModal from './components/AuthModal';
import ProductDetailModal from './components/ProductDetailModal';
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from './services/productApi';

function App() {
  const [halamanAktif, setHalamanAktif] = useState('beranda');
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedLokasi, setSelectedLokasi] = useState('Semua Lokasi');
  const [hanyaCod, setHanyaCod] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [token, setToken] = useState(
    () => localStorage.getItem('bekasbagus_token') || ''
  );
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bekasbagus_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAllProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message || 'Gagal memuat data dari server backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const lokasiOptions = [
    'Semua Lokasi',
    ...Array.from(
      new Set(products.map((item) => item.lokasi).filter(Boolean))
    ),
  ];

  const filteredProducts = products.filter((item) => {
    const cocokLokasi =
      selectedLokasi === 'Semua Lokasi' || item.lokasi === selectedLokasi;
    const cocokCod = !hanyaCod || item.bisaCod;
    return cocokLokasi && cocokCod;
  });

  const handleAuthSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('bekasbagus_token');
    localStorage.removeItem('bekasbagus_user');
    setToken('');
    setUser(null);
    setEditingProduct(null);
    setHalamanAktif('beranda');
  };

  const handleNavigasi = (halaman) => {
    if ((halaman === 'jual' || halaman === 'lapak') && !token) {
      setIsAuthOpen(true);
      return;
    }

    if (halaman !== 'jual') {
      setEditingProduct(null);
    }
    setHalamanAktif(halaman);
  };

  const handleSaveProduct = async (payload) => {
    if (!token) {
      setIsAuthOpen(true);
      throw new Error('Silakan masuk terlebih dahulu.');
    }

    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.id, payload);
        setProducts((prev) =>
          prev.map((item) => (item.id === editingProduct.id ? updated : item))
        );
        setEditingProduct(null);
      } else {
        const created = await createProduct(payload);
        setProducts((prev) => [...prev, created]);
      }
      setHalamanAktif('lapak');
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        setIsAuthOpen(true);
      }
      throw err;
    }
  };

  const handleStartEdit = (product) => {
    if (!token) {
      setIsAuthOpen(true);
      return;
    }
    setEditingProduct(product);
    setHalamanAktif('jual');
  };

  const handleDeleteProduct = async (id) => {
    if (!token) {
      setIsAuthOpen(true);
      return;
    }

    const konfirmasi = window.confirm(
      'Yakin ingin menghapus barang ini dari katalog?'
    );
    if (!konfirmasi) return;

    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        setIsAuthOpen(true);
      }
      alert(err.message || 'Gagal menghapus barang.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header
        setHalamanAktif={handleNavigasi}
        halamanAktif={halamanAktif}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {halamanAktif === 'beranda' && (
          <>
            <Hero />
            <div className="max-w-[1400px] mx-auto w-full px-5 md:px-10 py-12">
              <Categories />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 mt-4">
                <div>
                  <h2 className="font-logo text-2xl text-dark tracking-wide">
                    KATALOG BARANG
                  </h2>
                  <span className="text-sm text-graytxt">
                    {filteredProducts.length} barang tersedia
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 border border-bdr rounded-lg px-3 py-2 bg-white text-xs">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#1A4B8C"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <select
                      value={selectedLokasi}
                      onChange={(e) => setSelectedLokasi(e.target.value)}
                      className="bg-transparent text-dark font-medium focus:outline-none cursor-pointer"
                    >
                      {lokasiOptions.map((lokasi) => (
                        <option key={lokasi} value={lokasi}>
                          {lokasi}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-center gap-2 border border-bdr rounded-lg px-3 py-2 bg-white text-xs font-medium text-dark cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hanyaCod}
                      onChange={(e) => setHanyaCod(e.target.checked)}
                      className="accent-primary"
                    />
                    <span>Bisa COD Saja</span>
                  </label>
                </div>
              </div>

              {loading && (
                <p className="text-center text-graytxt py-10">
                  Memuat katalog dari server...
                </p>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                  {error}
                </div>
              )}

              {!loading && !error && (
                <ProductList
                  products={filteredProducts}
                  isManageMode={false}
                  onViewDetail={(product) => setSelectedProduct(product)}
                />
              )}
            </div>
          </>
        )}

        {halamanAktif === 'lapak' && (
          <div className="max-w-[1400px] mx-auto w-full px-5 md:px-10 py-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="font-logo text-3xl text-primary tracking-wide">
                  LAPAK SAYA
                </h1>
                <p className="text-sm text-graytxt mt-1">
                  Kelola daftar barang bekas yang kamu tawarkan (Edit atau Hapus).
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleNavigasi('jual')}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-primary rounded-lg hover:opacity-90 transition self-start sm:self-auto"
              >
                + Tambah Barang Baru
              </button>
            </div>

            <ProductList
              products={products}
              isManageMode={true}
              onViewDetail={(product) => setSelectedProduct(product)}
              onEdit={handleStartEdit}
              onDelete={handleDeleteProduct}
            />
          </div>
        )}

        {halamanAktif === 'jual' && (
          <div className="max-w-3xl mx-auto px-5 py-12">
            <div className="text-center mb-10">
              <h1 className="font-logo text-3xl md:text-4xl text-primary mb-2">
                {editingProduct ? 'Edit Data Barang' : 'Jual Barang Bekasmu'}
              </h1>
              <p className="text-graytxt">
                {editingProduct
                  ? 'Perbarui informasi barang lalu simpan perubahan.'
                  : 'Isi formulir di bawah ini untuk memulai. Gratis, dan bisa COD!'}
              </p>
            </div>
            <div className="bg-white border border-bdr rounded-xl p-8 shadow-sm">
              <ProductForm
                onSaveProduct={handleSaveProduct}
                editingProduct={editingProduct}
                onCancelEdit={() => {
                  setEditingProduct(null);
                  setHalamanAktif('lapak');
                }}
              />
            </div>
          </div>
        )}

        {halamanAktif === 'cara-cod' && (
          <CaraCOD setHalamanAktif={handleNavigasi} />
        )}
      </main>

      <footer className="text-center p-10 border-t border-bdr text-graytxt text-sm mt-auto">
        <p>
          &copy; 2026 Bekasbagus. Jual beli barang second lebih mudah dan aman dengan COD.
        </p>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        isLoggedIn={Boolean(token)}
        onRequireAuth={() => setIsAuthOpen(true)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default App;