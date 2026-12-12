export default function Navbar({ activePage, onNavigate, cartCount, user, onLogout }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-sage sticky-top shadow-sm">
      <div className="container">
        <button
          type="button"
          className="navbar-brand fw-bold fs-3 text-light btn btn-link text-decoration-none p-0"
          onClick={() => onNavigate('home')}
        >
          CartHub
        </button>

        <div className="d-flex align-items-center gap-3 flex-wrap">
          <button
            type="button"
            className={`btn btn-link text-light text-decoration-none p-0 d-none d-md-inline ${
              activePage === 'home' ? 'fw-bold text-decoration-underline' : ''
            }`}
            onClick={() => onNavigate('home')}
          >
            Products
          </button>

          <button
            type="button"
            className={`btn btn-link text-light text-decoration-none p-0 d-none d-md-inline ${
              activePage === 'add-product' ? 'fw-bold text-decoration-underline' : ''
            }`}
            onClick={() => onNavigate('add-product')}
          >
            Sell Product
          </button>

          <button
            type="button"
            className="btn btn-outline-light position-relative"
            onClick={() => onNavigate('checkout')}
          >
            <i className="bi bi-cart3"></i> Cart
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              {cartCount}
            </span>
          </button>

          {user ? (
            <div className="d-flex align-items-center gap-2">
              <span className="text-light small fw-semibold">
                Hi, {user.firstName}
              </span>
              <button
                type="button"
                className="btn btn-brown btn-sm"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => onNavigate('login')}
              >
                Login
              </button>
              <button
                type="button"
                className="btn btn-brown"
                onClick={() => onNavigate('signup')}
              >
                Signup
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
