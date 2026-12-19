import { useEffect, useState } from 'react';
import { storeApi } from './api/storeApi';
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
    const data = await storeApi.getProducts();
    setProducts(data);
  }

  async function fetchReviews() {
    const data = await storeApi.getReviews();
    setReviews(data);
  }

  async function fetchCart() {
    const data = await storeApi.getCart();
    setCart(data);
  }

  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([fetchProducts(), fetchReviews(), fetchCart()]);
        if (localStorage.getItem('carthub_token')) {
          try {
            const me = await storeApi.getMe();
            setUser(me);
            localStorage.setItem('carthub_user', JSON.stringify(me));
          } catch {
            // Token expired or invalid
          }
        }
      } catch (err) {
        setError(
          err.message ||
            'Unable to load data. Make sure the NestJS backend is running on port 3000.',
        );
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  async function handleAddToCart(productId) {
    const updatedCart = await storeApi.addToCart(productId, 1);
    setCart(updatedCart);
  }

  async function handleUpdateCartQuantity(productId, quantity) {
    const updatedCart = await storeApi.updateCartItem(productId, quantity);
    setCart(updatedCart);
  }

  async function handleRemoveCartItem(productId) {
    const updatedCart = await storeApi.removeCartItem(productId);
    setCart(updatedCart);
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
