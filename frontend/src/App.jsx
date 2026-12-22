
import { useEffect, useState } from 'react';
import './index.css';
import Analytics from './Analytics';
import aurevHero from './assets/aurev-hero.png';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://aurev-backend.onrender.com';

const categories = [
  {
    name: 'SHIRTS',
    image: 'photo-1603252109303-2751441dd157',
  },
  {
    name: 'HOODIES',
    image: 'https://d29c1z66frfv6c.cloudfront.net/pub/media/catalog/product/zoom/ae025cf75b67413e22ce52d2213cbec1f163aea7_xxl-1.jpg',
  },
  {
    name: 'JACKETS',
    image: 'photo-1551028719-00167b16eac5',
  },
  {
    name: 'T-SHIRTS',
    image: 'photo-1521572163474-6864f9cf17ab',
  },
  {
    name: 'GYM WEAR',
    image: 'https://thegymking.com/cdn/shop/files/8_293.jpg?v=1693305647',
  },
];


const imageUrl = (image) =>
  image.startsWith('http')
    ? image
    : `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`;
function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [activeFilters, setActiveFilters] = useState(null);

  const [shopperId] = useState(() => {
    let id = localStorage.getItem('aurev_shopper_id');

    if (!id) {
      id = `shopper_${crypto.randomUUID()}`;
      localStorage.setItem('aurev_shopper_id', id);
    }

    return id;
  });

  const [notifying, setNotifying] = useState(null);
  const [messages, setMessages] = useState({});

  // LOAD PRODUCTS
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/products/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load products');
        }
        return response.json();
      })
      .then((data) => {
        setProducts(data);
        setError('');
      })
      .catch((err) => {
        console.error('Product API error:', err);
        setError('Products could not be loaded. Please try again.');
      })
      .finally(() => setLoading(false));
  }, []);

  // NOTIFY ME
  const handleNotify = async (productId) => {
    setNotifying(productId);

    try {
      const response = await fetch(
  `${API_BASE_URL}/api/interests/notify/`,
  {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            product_id: productId,
            shopper_id: shopperId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to register interest.');
      }

      setMessages((previous) => ({
        ...previous,
        [productId]: data.message,
      }));
    } catch (error) {
      setMessages((previous) => ({
        ...previous,
        [productId]: error.message || 'Something went wrong.',
      }));
    } finally {
      setNotifying(null);
    }
  };

  // AI PRODUCT SEARCH
  const handleAISearch = async (event) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setSearchResults(null);
      setActiveFilters(null);
      setSearchError('Please enter what you are looking for.');
      return;
    }

    setSearching(true);
    setSearchError('');

    try {
      const response = await fetch(
  `${API_BASE_URL}/api/products/ai-search/?q=${encodeURIComponent(query)}`
);

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();

      setSearchResults(data.results || []);
      setActiveFilters(data.filters || null);
    } catch (err) {
      console.error('AI Search error:', err);
      setSearchError('Unable to search products. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  // CLEAR AI SEARCH
  const clearAISearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    setActiveFilters(null);
    setSearchError('');
  };

  return (
    <main>
      {/* ANNOUNCEMENT */}
      <div className="announcement">
        COMING SOON — A NEW STANDARD IN MENSWEAR
      </div>

      {/* NAVIGATION */}
      <header className="navbar">
        <a className="logo" href="#home">
          AUREV<span>.</span>
        </a>

        <nav>
          <a href="#home">HOME</a>
          <a href="#collections">COLLECTIONS</a>
          <a href="#products">SHOP</a>
          <a href="#about">OUR STORY</a>
        </nav>

        <a className="nav-cta" href="#products">
          EXPLORE COLLECTION ↗
        </a>
      </header>

      {/* HERO SECTION */}
      <section className="hero" id="home">
        <img
          className="hero-image"
          src={aurevHero}
          alt="AUREV premium neutral menswear campaign"
        />

        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="eyebrow">
            THE NEW MENSWEAR CULTURE · 2026
          </span>

          <h1>
            Defined by
            <br />
            the <em>details.</em>
          </h1>

          <p>
            Thoughtful essentials. Timeless silhouettes.
            A new expression of everyday luxury.
          </p>

          <a href="#products" className="primary-btn">
            DISCOVER THE COLLECTION <span>↗</span>
          </a>
        </div>

        <div className="hero-bottom">
          <span>01 / THE FIRST EDITION</span>
          <span>DESIGNED FOR EVERYDAY DISTINCTION</span>
        </div>
      </section>

      {/* BRAND INTRODUCTION */}
      <section className="intro" id="about">
        <span className="eyebrow">LESS, BUT BETTER.</span>

        <h2>
          Not just what you wear.
          <br />
          <em>How you carry it.</em>
        </h2>

        <p>
          AUREV is a modern menswear label built around
          considered design, effortless comfort and
          enduring style.
        </p>
      </section>

      {/* COLLECTION CATEGORIES */}
      <section className="collections section" id="collections">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CURATED FOR YOU</span>
            <h2>Explore categories</h2>
          </div>

          <span className="muted">01 — 05</span>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <a
              className="category-card"
              href="#products"
              key={category.name}
            >
              <img
                src={imageUrl(category.image)}
                alt={category.name}
              />

              <div className="category-overlay">
                <span>0{index + 1} / COLLECTION</span>
                <h3>{category.name}</h3>
                <span>EXPLORE ↗</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* PRODUCTS AND AI FINDER */}
      <section className="products section" id="products">

        {/* AI PRODUCT FINDER */}
        <div className="ai-finder">
          <span className="eyebrow">DISCOVER YOUR STYLE</span>

          <h2>Find your perfect fit.</h2>

          <p>
            Tell us what you're looking for.
            We'll find the right pieces.
          </p>

          <form
            className="ai-search-form"
            onSubmit={handleAISearch}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Try: White shirts under 1000..."
              aria-label="Describe the product you want"
              maxLength={200}
            />

            <button type="submit" disabled={searching}>
              {searching
                ? 'SEARCHING...'
                : 'FIND PRODUCTS ↗'}
            </button>
          </form>

          <div className="search-suggestions">
            <span>TRY:</span>

            {[
              'White shirt',
              'Shirts under 1000',
              'White shirts under 1000',
              'Purple jacket under 100',
            ].map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                onClick={() => setSearchQuery(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>

          {searchError && (
            <p className="search-error" role="alert">
              {searchError}
            </p>
          )}

          {activeFilters && (
            <div className="search-summary">
              <span>YOUR SEARCH FILTERS</span>

              {activeFilters.category && (
                <span>{activeFilters.category}</span>
              )}

              {activeFilters.color && (
                <span>{activeFilters.color}</span>
              )}

              {activeFilters.max_price !== null && (
                <span>
                  Under ₹{activeFilters.max_price}
                </span>
              )}

              <button
                type="button"
                onClick={clearAISearch}
              >
                CLEAR SEARCH ×
              </button>
            </div>
          )}
        </div>

        {/* PRODUCT HEADING */}
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE FIRST EDITION</span>
            <h2>Selected essentials</h2>
          </div>

          <span className="muted">COMING SOON</span>
        </div>

        {/* PRODUCT LIST */}
        <div>
          {loading && (
            <p>Loading AUREV collection...</p>
          )}

          {error && (
            <p role="alert">{error}</p>
          )}

          {!loading && !error && products.length === 0 && (
            <p>No products available yet.</p>
          )}

          <div className="product-grid">
            {(searchResults ?? products).map((product) => (
              <article
                className="product-card"
                key={product.id}
              >
                <div className="product-image">
                  <img
                    src={product.image_url}
                    alt={product.name}
                  />

                  <span className="coming-badge">
                    COMING SOON
                  </span>
                </div>

                <div className="product-info">
                  <div>
                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <span className="product-color">
                      {product.color}
                    </span>
                  </div>

                  <strong>
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </strong>
                </div>

                <button
                  className="notify-btn"
                  type="button"
                  disabled={notifying === product.id}
                  onClick={() => handleNotify(product.id)}
                >
                  {notifying === product.id
                    ? 'PLEASE WAIT...'
                    : 'NOTIFY ME ↗'}
                </button>

                {messages[product.id] && (
                  <p
                    className="notify-message"
                    role="status"
                  >
                    {messages[product.id]}
                  </p>
                )}
              </article>
            ))}
          </div>

          {searchResults !== null &&
            searchResults.length === 0 && (
              <div className="no-results">
                <h3>No matching pieces found.</h3>

                <p>
                  Try another color, category or budget.
                </p>

                <button
                  type="button"
                  onClick={clearAISearch}
                >
                  VIEW ALL PRODUCTS
                </button>
              </div>
            )}
        </div>
      </section>

      {/* ANALYTICS DASHBOARD */}
      <Analytics />

      {/* FOOTER */}
      <footer>
        <a className="logo footer-logo" href="#home">
          AUREV<span>.</span>
        </a>

        <p>MODERN MENSWEAR. TIMELESS INTENT.</p>

        <span>© 2026 AUREV. ALL RIGHTS RESERVED.</span>
      </footer>
    </main>
  );
}

export default App;
