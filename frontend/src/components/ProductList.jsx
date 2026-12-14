import ProductCard from './ProductCard';

export default function ProductList({
  products,
  isManageMode = false,
  onViewDetail,
  onEdit,
  onDelete,
}) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-graytxt border border-dashed border-bdr rounded-lg">
        Tidak ada barang bekas yang sesuai dengan filter saat ini.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isManageMode={isManageMode}
          onViewDetail={onViewDetail}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}