export default function Hero({ onSellClick }) {
  return (
    <section className="hero-banner text-center">
      <div className="container">
        <h1 className="display-3 fw-bold mb-3">Elevate Your Everyday Style</h1>
        <p className="lead mb-4 col-md-8 mx-auto">
          Explore handpicked premium essentials curated for functionality, beauty,
          and long-lasting quality.
        </p>
        <a href="#products" className="btn btn-brown btn-lg px-4 me-2">
          Shop Collection
        </a>
        <button
          type="button"
          className="btn btn-outline-light btn-lg px-4"
          onClick={onSellClick}
        >
          + Sell Product
        </button>
      </div>
    </section>
  );
}
