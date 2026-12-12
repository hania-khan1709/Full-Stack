import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductList from './components/ProductList';
import ReviewSection from './components/ReviewSection';
import AddProductForm from './components/AddProductForm';
import CartCheckout from './components/CartCheckout';
import LoginForm from './components/LoginForm';
import SignupForm from './components/SignupForm';
import Footer from './components/Footer';

function loadSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('carthub_user') || 'null');
  } catch {
    return null;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [cart, setCart] = useState({ items: [], subtotal: 0, itemCount: 0 });
  const [user, setUser] = useState(loadSavedUser);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchProducts() {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error('Unable to load products. Make sure the NestJS backend is running on port 3000.');
    setProducts(await res.json());
  }

  async function fetchReviews() {
    const res = await fetch('/api/reviews');
    if (res.ok) setReviews(await res.json());
  }

  async function fetchCart() {
    const res = await fetch('/api/cart');
    if (res.ok) setCart(await res.json());
  }

  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([fetchProducts(), fetchReviews(), fetchCart()]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  async function handleAddToCart(productId) {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    if (!res.ok) throw new Error('Failed to add item to cart');
    setCart(await res.json());
  }

  async function handleUpdateCartQuantity(productId, quantity) {
    const res = await fetch(`/api/cart/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
    if (res.ok) setCart(await res.json());
  }

  async function handleRemoveCartItem(productId) {
    const res = await fetch(`/api/cart/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
    if (res.ok) setCart(await res.json());
  }

  function handleProductCreated(newProduct) {
    setProducts((prev) => [newProduct, ...prev]);
    setTimeout(() => setActivePage('home'), 600);
  }

  function handleReviewAdded(newReview) {
    setReviews((prev) => [...prev, newReview]);
  }

  function handleLoginSuccess(loggedInUser, token) {
    localStorage.setItem('carthub_user', JSON.stringify(loggedInUser));
    if (token) localStorage.setItem('carthub_token', token);
    setUser(loggedInUser);
    setActivePage('home');
  }

  function handleLogout() {
    localStorage.removeItem('carthub_user');
    localStorage.removeItem('carthub_token');
    setUser(null);
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        cartCount={cart.itemCount ?? 0}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-grow-1">
        {activePage === 'home' && (
          <>
            <Hero onSellClick={() => setActivePage('add-product')} />
            <ProductList
              products={products}
              loading={loading}
              error={error}
              onAddToCart={handleAddToCart}
              onAddProductClick={() => setActivePage('add-product')}
            />
            <ReviewSection
              reviews={reviews}
              onReviewAdded={handleReviewAdded}
            />
          </>
        )}

        {activePage === 'add-product' && (
          <AddProductForm
            onProductCreated={handleProductCreated}
            onCancel={() => setActivePage('home')}
          />
        )}

        {activePage === 'checkout' && (
          <CartCheckout
            cart={cart}
            user={user}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onOrderPlaced={fetchCart}
            onContinueShopping={() => setActivePage('home')}
          />
        )}

        {activePage === 'login' && (
          <LoginForm
            onLoginSuccess={handleLoginSuccess}
            onGoToSignup={() => setActivePage('signup')}
          />
        )}

        {activePage === 'signup' && (
          <SignupForm
            onSignupSuccess={() => setActivePage('login')}
            onGoToLogin={() => setActivePage('login')}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
