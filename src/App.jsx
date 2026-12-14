
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import {
  Search, ShoppingBag, MessageCircle, Menu, X,
  Plus, Minus, ArrowRight, ArrowLeft, Laptop,
  Smartphone, ShieldCheck, Truck, Headphones,
  Globe, Wrench, Network
} from "lucide-react";
import "./App.css";

const WHATSAPP_NUMBER = "2348105569730";
const CART_STORAGE_KEY = "igadget-shopping-cart";

const money = (price) =>
  `₦${Number(price || 0).toLocaleString("en-NG")}`;

function getSavedCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) return [];

    return parsedCart.filter(
      (item) =>
        item &&
        item.id &&
        typeof item.name === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );
  } catch (error) {
    console.error("Could not restore saved cart:", error);
    return [];
  }
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Restore the saved cart when the website opens.
  const [cart, setCart] = useState(getSavedCart);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Automatically save the cart whenever it changes.
  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
      );
    } catch (error) {
      console.error("Could not save shopping cart:", error);
    }
  }, [cart]);

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("available", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Product loading error:", error.message);
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  const categories = [
    "All",
    ...new Set(products.map((p) => p.category).filter(Boolean))
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      `${product.name} ${product.category || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  function addToCart(product) {
    setCart((previous) => {
      const existing = previous.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: item.quantity + 1
              }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });

    setSelectedProduct(null);
  }

  function changeQuantity(id, amount) {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(id) {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * item.quantity,
    0
  );

  function orderSingleProduct(product) {
    const message = `Hello I Gadget and Technology 👋

I would like to order:

Product: ${product.name}
Price: ${money(product.price)}

Please confirm if this product is currently available and let me know the delivery options and charges.

I will make payment after you confirm availability and send your account details.

Thank you.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function checkoutCart() {
    if (!cart.length) return;

    const items = cart.map((item, index) =>
      `${index + 1}. ${item.name}\n   Quantity: ${item.quantity}\n   Unit price: ${money(item.price)}\n   Subtotal: ${money(Number(item.price) * item.quantity)}`
    ).join("\n\n");

    const message = `Hello I Gadget and Technology 👋

I would like to place an order for the following products:

${items}

TOTAL LISTED PRICE: ${money(cartTotal)}

Please confirm the availability of these products and let me know the delivery options and charges.

I will make payment after you confirm availability and send your account details.

Thank you.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const services = [
    { icon: <Smartphone />, title: "Phones & Gadgets", description: "Smartphones and accessories." },
    { icon: <Laptop />, title: "Laptop Sales", description: "Quality laptops for work and business." },
    { icon: <Wrench />, title: "Repairs", description: "Phone and laptop repairs." },
    { icon: <Globe />, title: "Web Development", description: "Modern websites for businesses." },
    { icon: <Network />, title: "Networking", description: "Networking and IT solutions." },
    { icon: <Truck />, title: "Nationwide Delivery", description: "Delivery across Nigeria." }
  ];

  return (
    <div className="store">

      <div className="top-bar">
        Quality Gadgets. Trusted Service. Nationwide Delivery.
      </div>

      <header className="store-header">
        <a href="#home" className="brand">
          <span className="brand-icon"><ShoppingBag size={24} /></span>
          <span>
            <strong>I GADGET</strong>
            <small>AND TECHNOLOGY</small>
          </span>
        </a>

        <nav className={menuOpen ? "navigation navigation-open" : "navigation"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#products" onClick={() => setMenuOpen(false)}>Shop</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>

        <div className="header-actions">
          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping cart"
          >
            <ShoppingBag size={21} />
            <span>Cart</span>
            {cartCount > 0 && <b>{cartCount}</b>}
          </button>

          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">WELCOME TO I GADGET & TECHNOLOGY</span>

          <h1>
            Technology meets
            <span> excellence.</span>
          </h1>

          <p>
            Discover premium smartphones, laptops and accessories.
            Get quality gadgets and reliable technology services
            from a store you can trust.
          </p>

          <div className="hero-actions">
            <a href="#products" className="gold-button">
              Explore Products <ArrowRight size={18} />
            </a>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
              className="outline-button"
            >
              <MessageCircle size={18} /> Contact Us
            </a>
          </div>

          <div className="hero-trust">
            <span><ShieldCheck size={17} /> Trusted Service</span>
            <span><Truck size={17} /> Nationwide Delivery</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-circle">
            <Smartphone size={145} strokeWidth={1} />
            <div className="hero-caption">
              <span>PREMIUM TECHNOLOGY</span>
              <strong>Made for you.</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div><ShieldCheck /><span><strong>Quality Products</strong><small>Carefully selected gadgets</small></span></div>
        <div><Truck /><span><strong>Nationwide Delivery</strong><small>Across Nigeria</small></span></div>
        <div><Headphones /><span><strong>Customer Support</strong><small>We're here to help</small></span></div>
      </section>

      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <span className="eyebrow">OUR COLLECTION</span>
            <h2>Explore our products<span>.</span></h2>
            <p>Find the right technology for your lifestyle.</p>
          </div>
          <span className="product-count">{products.length} products</span>
        </div>

        <div className="shop-controls">
          <div className="search-box">
            <Search size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search phones, laptops and more..."
            />
          </div>

          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={category === item ? "category active-category" : "category"}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading our products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <ShoppingBag size={42} />
            <h3>No products found</h3>
            <p>Try another search or category.</p>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <button
                  className="product-image"
                  onClick={() => setSelectedProduct(product)}
                  aria-label={`View ${product.name}`}
                >
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} />
                  ) : (
                    <Smartphone size={75} strokeWidth={1} />
                  )}
                  <span className="image-label">VIEW DETAILS</span>
                </button>

                <div className="product-info">
                  <span className="product-category">
                    {product.category || "Gadget"}
                  </span>
                  <h3>{product.name}</h3>
                  <strong className="product-price">{money(product.price)}</strong>

                  <div className="product-buttons">
                    <button
                      className="details-button"
                      onClick={() => setSelectedProduct(product)}
                    >
                      Details
                    </button>
                    <button
                      className="add-button"
                      onClick={() => addToCart(product)}
                    >
                      <Plus size={17} /> Add to cart
                    </button>
                  </div>

                  <button
                    className="direct-order"
                    onClick={() => orderSingleProduct(product)}
                  >
                    <MessageCircle size={16} /> Order directly on WhatsApp
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="services-section" id="services">
        <div className="section-heading centered">
          <span className="eyebrow">WHAT WE DO</span>
          <h2>More than a gadget store<span>.</span></h2>
          <p>Technology solutions for individuals and businesses.</p>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <div className="service-card" key={service.title}>
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="contact-section" id="contact">
        <span className="eyebrow">LET'S CONNECT</span>
        <h2>Need something special?</h2>
        <p>Talk to our team. We'll be happy to assist you.</p>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
          className="gold-button"
        >
          <MessageCircle size={19} /> Chat with us on WhatsApp
        </a>

        <div className="contact-details">
          <p>📍 10 Olayeni Street, Computer Village, Ikeja, Lagos.</p>
          <p>📞 08105569730</p>
          <p>✉️ igadgetsandtechnology@gmail.com</p>
        </div>
      </section>

      <footer className="store-footer">
        <a href="#home" className="brand footer-brand">
          <span className="brand-icon"><ShoppingBag size={22} /></span>
          <span><strong>I GADGET</strong><small>AND TECHNOLOGY</small></span>
        </a>
        <p>Quality Gadgets. Trusted Service. Nationwide Delivery.</p>
        <small>© {new Date().getFullYear()} I Gadget and Technology. All rights reserved.</small>
      </footer>

      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-button" onClick={() => setSelectedProduct(null)}>
              <X />
            </button>

            <div className="modal-image">
              {selectedProduct.image_url ? (
                <img src={selectedProduct.image_url} alt={selectedProduct.name} />
              ) : (
                <Smartphone size={90} />
              )}
            </div>

            <div className="modal-info">
              <span className="eyebrow">{selectedProduct.category || "GADGET"}</span>
              <h2>{selectedProduct.name}</h2>
              <strong className="modal-price">{money(selectedProduct.price)}</strong>
              <p>{selectedProduct.description || "Contact us for more product information."}</p>

              <button className="gold-button full-button" onClick={() => addToCart(selectedProduct)}>
                <Plus size={18} /> Add to cart
              </button>

              <button className="outline-button full-button" onClick={() => orderSingleProduct(selectedProduct)}>
                <MessageCircle size={18} /> Order on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="cart-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="cart-panel" onClick={(e) => e.stopPropagation()}>
            <div className="cart-heading">
              <div>
                <span className="eyebrow">YOUR SELECTION</span>
                <h2>Shopping Cart ({cartCount})</h2>
              </div>
              <button className="close-button" onClick={() => setCartOpen(false)}>
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag size={45} />
                <h3>Your cart is empty</h3>
                <p>Add products to get started.</p>
                <button className="gold-button" onClick={() => setCartOpen(false)}>
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div className="cart-item-image">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.name} />
                        ) : <Smartphone size={28} />}
                      </div>

                      <div className="cart-item-info">
                        <h3>{item.name}</h3>
                        <strong>{money(item.price)}</strong>

                        <div className="quantity-controls">
                          <button onClick={() => changeQuantity(item.id, -1)}><Minus size={14} /></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => changeQuantity(item.id, 1)}><Plus size={14} /></button>
                          <button className="remove-item" onClick={() => removeFromCart(item.id)}>Remove</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="total-row">
                    <span>Listed total</span>
                    <strong>{money(cartTotal)}</strong>
                  </div>
                  <p>Availability, final price and delivery charges will be confirmed on WhatsApp before payment.</p>

                  <button className="gold-button full-button" onClick={checkoutCart}>
                    Send order on WhatsApp <ArrowRight size={18} />
                  </button>

                  <button className="continue-button" onClick={() => setCartOpen(false)}>
                    <ArrowLeft size={16} /> Continue shopping
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      <a
        className="floating-whatsapp"
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us"
      >
        <MessageCircle size={27} />
      </a>
    </div>
  );
}
