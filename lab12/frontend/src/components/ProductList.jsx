import { useState } from 'react';
import ProductCard from './ProductCard';

const CATEGORIES = ['All', 'Tech', 'Wearables', 'Footwear', 'Accessories'];

export default function ProductList({
  products,
  loading,
  error,
  onAddToCart,
  onAddProductClick,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.sellerName.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="products" className="container my-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold text-sage m-0">Featured Products</h2>
          <p className="text-muted m-0">Curated items chosen by our top creators</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-success btn-sm"
          onClick={onAddProductClick}
        >
          + Add Product
        </button>
      </div>

      {/* Category Filter Pills & Search using useState */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="d-flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`btn btn-sm ${
                selectedCategory === category
                  ? 'btn-sage'
                  : 'btn-outline-secondary'
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="form-control form-control-sm"
          style={{ maxWidth: '260px' }}
          placeholder="Search products or sellers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">Loading products...</div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-5 text-muted">
          No matching products found.
        </div>
      ) : (
        <div className="row g-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}
