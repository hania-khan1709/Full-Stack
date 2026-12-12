import { useState } from 'react';

export default function AddProductForm({ onProductCreated, onCancel }) {
  const [sellerName, setSellerName] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Tech');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sellerName,
          name,
          price: Number(price),
          category,
          imageUrl,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish product.');

      setAlert({ type: 'success', text: 'Product published successfully!' });
      onProductCreated(data);
    } catch (err) {
      setAlert({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-7">
          <div className="card border-0 shadow-sm p-4 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h3 className="fw-bold mb-0">List a New Product</h3>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={onCancel}
              >
                Back to Shop
              </button>
            </div>
            <p className="text-muted small mb-4">
              Add your product details to showcase on CartHub
            </p>

            {alert && <div className={`alert alert-${alert.type}`}>{alert.text}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Seller Name</label>
                <select
                  className="form-select"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select seller
                  </option>
                  <option value="Hania">Hania</option>
                  <option value="Anna">Anna</option>
                  <option value="Adina">Adina</option>
                  <option value="Raffay">Raffay</option>
                  <option value="Hamza">Hamza</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Product Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Wireless Ergonomic Mouse"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Price ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="49.99"
                    step="0.01"
                    min="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="Tech">Tech</option>
                    <option value="Wearables">Wearables</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Image URL</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  required
                />
                <small className="text-muted">
                  Paste an image link for the product
                </small>
              </div>

              <div className="mb-4">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Brief details about the item..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-sage w-100 py-2"
                disabled={submitting}
              >
                {submitting ? 'Publishing...' : 'Publish Product'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
