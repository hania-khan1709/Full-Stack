import { useState } from 'react';

export default function CartCheckout({
  cart,
  user,
  onUpdateQuantity,
  onRemoveItem,
  onOrderPlaced,
  onContinueShopping,
}) {
  const [fullName, setFullName] = useState(
    user ? `${user.firstName} ${user.lastName || ''}`.trim() : '',
  );
  const [shippingAddress, setShippingAddress] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cvv, setCvv] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  const items = cart?.items || [];
  const subtotal = Number(cart?.subtotal || 0).toFixed(2);

  async function handleCheckout(e) {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, shippingAddress, cardNumber }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not place order.');

      setAlert({
        type: 'success',
        text: `Order ${data.order.id} placed for $${Number(data.order.subtotal).toFixed(2)}!`,
      });
      setShippingAddress('');
      setCardNumber('');
      setCvv('');
      await onOrderPlaced();
    } catch (err) {
      setAlert({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container my-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Your Cart & Checkout</h2>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={onContinueShopping}
        >
          Continue Shopping
        </button>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm p-4 mb-4 bg-white">
            <h4 className="fw-bold mb-3">Shopping Cart</h4>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted py-4">
                        Your cart is empty.{' '}
                        <button
                          type="button"
                          className="btn btn-link p-0 fw-bold text-sage text-decoration-none"
                          onClick={onContinueShopping}
                        >
                          Browse products
                        </button>
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.productId}>
                        <td>{item.name}</td>
                        <td>${Number(item.price).toFixed(2)}</td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            className="form-control form-control-sm text-center"
                            style={{ width: '65px' }}
                            value={item.quantity}
                            onChange={(e) =>
                              onUpdateQuantity(
                                item.productId,
                                Math.max(1, parseInt(e.target.value, 10) || 1),
                              )
                            }
                          />
                        </td>
                        <td>${Number(item.lineTotal).toFixed(2)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => onRemoveItem(item.productId)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
              <span className="fs-5 fw-bold">Subtotal:</span>
              <span className="fs-4 fw-bold text-sage">${subtotal}</span>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm p-4 bg-white">
            <h4 className="fw-bold mb-3">Shipping & Payment</h4>
            {alert && <div className={`alert alert-${alert.type}`}>{alert.text}</div>}

            <form onSubmit={handleCheckout}>
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Hamza Khan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Shipping Address</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="House / Street / City"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="XXXX-XXXX-XXXX-XXXX"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">CVV</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-brown w-100 py-2"
                disabled={submitting || items.length === 0}
              >
                {submitting ? 'Placing Order...' : `Place Order ($${subtotal})`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
