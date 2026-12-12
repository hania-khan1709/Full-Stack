import { useState } from 'react';

export default function ProductCard({ product, onAddToCart }) {
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  async function handleAdd() {
    setAdding(true);
    try {
      await onAddToCart(product.id);
      setAdded(true);
      setTimeout(() => setAdded(false), 900);
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="col-lg-3 col-md-6">
      <div className="card card-custom shadow-sm h-100">
        <img
          src={product.imageUrl}
          className="card-img-top product-img"
          alt={product.name}
        />
        <div className="card-body d-flex flex-column">
          <span className="badge bg-secondary w-auto mb-2 align-self-start">
            {product.category}
          </span>
          <h5 className="card-title fw-bold text-brown">{product.name}</h5>
          <p className="card-text text-muted small mb-2">
            Listed by {product.sellerName}
          </p>
          <div className="mt-auto d-flex justify-content-between align-items-center">
            <span className="fs-5 fw-bold text-sage">
              ${Number(product.price).toFixed(2)}
            </span>
            <button
              type="button"
              className="btn btn-sage btn-sm"
              disabled={adding}
              onClick={handleAdd}
            >
              {added ? (
                <>
                  <i className="bi bi-check2"></i> Added
                </>
              ) : (
                <>
                  <i className="bi bi-cart-plus"></i>{' '}
                  {adding ? 'Adding...' : 'Add to Cart'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
