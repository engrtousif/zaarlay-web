"use client";

import { useEffect, useMemo, useState } from "react";

export type StoreProduct = {
  id: number | string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number | null;
  description: string;
  sizes: string[];
  colors: string[];
  sku: string;
  tone: string;
  label?: string;
  imagePosition: string;
  imageUrl?: string | null;
  variants?: Array<{ sku: string; size: string; color: string }>;
};

type Product = StoreProduct;

type CartLine = { product: Product; size: string; color: string; quantity: number; variantSku: string };

const heroSlides = [
  { eyebrow: "THE ART OF EVERYDAY ELEGANCE", title: <>Elegance in<br /><em>every essence.</em></>, description: "Discover considered essentials, refined details and effortless comfort — thoughtfully brought together by ZAARLAY.", caption: <>Elegance<br />in every essence.</>, cta: "DISCOVER THE COLLECTION" },
  { eyebrow: "COMFORT, BEAUTIFULLY REFINED", title: <>Made for your<br /><em>kind of comfort.</em></>, description: "Soft-feel favourites and carefully selected essentials that move with you, every day.", caption: <>Comfort<br />without compromise.</>, cta: "FIND YOUR FAVOURITES" },
  { eyebrow: "A MORE CONFIDENT EVERYDAY", title: <>Feel good.<br /><em>Be your best.</em></>, description: "A little luxury in the details. Explore pieces designed to help you feel comfortable and confident in your own way.", caption: <>Your everyday<br />deserves elegance.</>, cta: "EXPLORE ZAARLAY" },
];



const money = (value: number) => new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(value);

function BrandMark() {
  return <a className="brand-mark" href="#home" aria-label="ZAARLAY home"><img src="/zaarlay-logo.svg" alt="ZAARLAY — Elegance in every Essence" /></a>;
}

export default function Storefront({ initialProducts }: { initialProducts?: StoreProduct[] }) {
  const catalogue = initialProducts ?? [];
  const categories = useMemo(() => ["All", ...Array.from(new Set(catalogue.map((product) => product.category)))], [catalogue]);
  const categoryProducts = useMemo(() => categories.slice(1).map((category) => catalogue.find((product) => product.category === category)), [categories, catalogue]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSlide, setActiveSlide] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [customerAuthenticated, setCustomerAuthenticated] = useState(false);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(3500);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesReady, setFavoritesReady] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const [expandedDescriptions, setExpandedDescriptions] = useState<string[]>([]);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const visibleProducts = useMemo(() => catalogue.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = (product.name + " " + product.category).toLowerCase().includes(search.toLowerCase());
    const matchesFavorites = !showFavoritesOnly || favorites.includes(String(product.id));
    return matchesCategory && matchesSearch && matchesFavorites;
  }), [activeCategory, search, catalogue, favorites, showFavoritesOnly]);
  useEffect(() => {
    setShowAllProducts(false);
  }, [activeCategory, search, showFavoritesOnly]);

  useEffect(() => {
    const updateBackToTop = () => setShowBackToTop(window.scrollY > 300);
    updateBackToTop();
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    return () => window.removeEventListener("scroll", updateBackToTop);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % heroSlides.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch("/api/account/session").then((response) => setCustomerAuthenticated(response.ok)).catch(() => setCustomerAuthenticated(false));
  }, []);

  useEffect(() => {
    fetch("/api/storefront/settings").then((response) => response.json()).then((settings) => {
      if (Number.isSafeInteger(settings.freeShippingThreshold) && settings.freeShippingThreshold >= 0) setFreeShippingThreshold(settings.freeShippingThreshold);
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("zaarlay-cart");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed as CartLine[]);
      }
    } catch {
      window.localStorage.removeItem("zaarlay-cart");
    } finally {
      setCartReady(true);
    }
  }, []);

  useEffect(() => {
    if (cartReady) window.localStorage.setItem("zaarlay-cart", JSON.stringify(cart));
  }, [cart, cartReady]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("zaarlay-favorites");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setFavorites(parsed.filter((id): id is string => typeof id === "string"));
      }
    } catch {
      window.localStorage.removeItem("zaarlay-favorites");
    } finally {
      setFavoritesReady(true);
    }
  }, []);

  useEffect(() => {
    if (favoritesReady) window.localStorage.setItem("zaarlay-favorites", JSON.stringify(favorites));
  }, [favorites, favoritesReady]);

  useEffect(() => {
    const sharedProductId = new URLSearchParams(window.location.search).get("product");
    if (!sharedProductId) return;
    const sharedProduct = catalogue.find((product) => String(product.id) === sharedProductId);
    if (sharedProduct) {
      setSelectedProduct(sharedProduct);
      setSelectedSize(sharedProduct.sizes[0] ?? "");
      setSelectedColor(sharedProduct.variants?.find((variant) => variant.size === sharedProduct.sizes[0])?.color ?? sharedProduct.colors[0] ?? "Default");
      window.setTimeout(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }), 150);
    }
  }, [catalogue]);

  const cartTotal = cart.reduce((total, line) => total + line.product.price * line.quantity, 0);

  function toggleFavorite(product: Product) {
    const id = String(product.id);
    setFavorites((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  }

  async function shareProduct(product: Product) {
    const url = new URL("/", window.location.origin);
    url.searchParams.set("product", String(product.id));
    url.hash = "shop";
    const shareData = { title: product.name, text: `${product.name} — ZAARLAY | Rs. ${money(product.price)}`, url: url.toString() };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareNotice("Product link ready to share");
      } else {
        await navigator.clipboard.writeText(shareData.url);
        setShareNotice("Product link copied");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(shareData.url);
        setShareNotice("Product link copied");
      } catch {
        setShareNotice("Could not copy link on this browser");
      }
    }
    window.setTimeout(() => setShareNotice(""), 2600);
  }

  function addSelectedProduct() {
    if (!selectedProduct || !selectedSize || !selectedColor) return;
    if (!customerAuthenticated) {
      const returnPath = "/?product=" + encodeURIComponent(String(selectedProduct.id));
      window.location.assign("/account?next=" + encodeURIComponent(returnPath));
      return;
    }
    const selectedVariant = selectedProduct.variants?.find((variant) => variant.size === selectedSize && variant.color === selectedColor);
    const sizeSku = selectedSize.toUpperCase().replace(/[^A-Z0-9]+/g, "-");
    const colorSku = selectedColor.toUpperCase().replace(/[^A-Z0-9]+/g, "-");
    const variantSku = selectedVariant?.sku ?? `${selectedProduct.sku}-${sizeSku}-${colorSku}`;
    setCart((items) => {
      const existing = items.find((line) => line.variantSku === variantSku);
      return existing
        ? items.map((line) => line.variantSku === variantSku ? { ...line, quantity: line.quantity + 1 } : line)
        : [...items, { product: selectedProduct, size: selectedSize, color: selectedColor, quantity: 1, variantSku }];
    });
    setSelectedProduct(null);
    setCartOpen(true);
  }

  const chooseCategory = (category: string) => {
    setActiveCategory(category);
    setMenuOpen(false);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main>
      <div className="announcement">Welcome to ZAARLAY <span>✦</span> Free delivery on orders above Rs. {money(freeShippingThreshold)}</div>
      <header className="site-header">
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
        <BrandMark />
        <nav className={menuOpen ? "main-nav nav-open" : "main-nav"} aria-label="Main navigation">
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#shop" onClick={() => setMenuOpen(false)}>Shop</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>Our Story</a>
          <a href="#footer" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
        <div className="header-actions">
          <label className="search-box"><span>⌕</span><input aria-label="Search products" placeholder="Search" value={search} onChange={(event) => { setSearch(event.target.value); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} /></label>
          <button className={showFavoritesOnly ? "favorites-button active" : "favorites-button"} onClick={() => { setShowFavoritesOnly((value) => !value); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} aria-pressed={showFavoritesOnly} aria-label={`Show saved favourites, ${favorites.length} items`} title="Saved favourites">♡ <span>{favorites.length}</span></button>
          <a className="customer-account-link" href="/account">{customerAuthenticated ? "My account" : "Sign in"}</a>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Shopping bag, ${cart.length} items`}>Bag <span>{cart.length}</span></button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div key={activeSlide} className="hero-slide-copy">
            <p className="eyebrow">{heroSlides[activeSlide].eyebrow}</p>
            <h1>{heroSlides[activeSlide].title}</h1>
            <p className="hero-description">{heroSlides[activeSlide].description}</p>
            <div className="hero-buttons"><a className="button-primary" href="#shop">{heroSlides[activeSlide].cta} <span>↗</span></a><a className="text-link" href="#story">Discover our story</a></div>
          </div>
        </div>
        <div className={`hero-art hero-art-slide-${activeSlide}`} aria-label="ZAARLAY signature gold and navy emblem"><div className="hero-emblem"><span>Z</span></div>
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-sun" /><div className="art-ribbon ribbon-one" /><div className="art-ribbon ribbon-two" />
          <div key={activeSlide} className="art-caption"><span>THE ZAARLAY EDIT</span><strong>{heroSlides[activeSlide].caption}</strong></div>
          <span className="art-number">0{activeSlide + 1} / 0{heroSlides.length}</span>
          <div className="hero-slide-controls">
            <button type="button" aria-label="Previous slide" onClick={() => setActiveSlide((activeSlide + heroSlides.length - 1) % heroSlides.length)}>←</button>
            {heroSlides.map((slide, index) => <button type="button" key={slide.eyebrow} className={activeSlide === index ? "active" : ""} aria-label={`Go to slide ${index + 1}`} aria-pressed={activeSlide === index} onClick={() => setActiveSlide(index)} />)}
            <button type="button" aria-label="Next slide" onClick={() => setActiveSlide((activeSlide + 1) % heroSlides.length)}>→</button>
          </div>
        </div>
        <div className="hero-bottom"><span>DESIGNED FOR EVERYDAY CONFIDENCE</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="benefit-strip" aria-label="ZAARLAY benefits">
        <div><span>✳</span><p><strong>Comfort first</strong><small>Made for your everyday</small></p></div>
        <div><span>◇</span><p><strong>Thoughtful quality</strong><small>Details that matter</small></p></div>
        <div><span>♡</span><p><strong>Discreet delivery</strong><small>Your privacy matters</small></p></div>
        <div><span>✧</span><p><strong>Made for confidence</strong><small>Feel good in your own way</small></p></div>
      </section>

      <section className="category-section section-wrap">
        <div className="section-heading"><div><p className="eyebrow">FIND YOUR FEEL-GOOD</p><h2>Explore the collections</h2></div><p>Everyday favourites and little luxuries, thoughtfully brought together.</p></div>
        <div className="category-grid">
          {categoryProducts.map((product, index) => product && <button key={product.category} className={`category-tile category-image-tile tile-${index + 1}`} style={{ backgroundImage: "linear-gradient(180deg, rgba(35,25,28,.04), rgba(35,25,28,.62))" }} onClick={() => chooseCategory(product.category)}>{product.imageUrl && <img className="category-tile-image" src={product.imageUrl} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />}<span className="tile-index">{String(index + 1).padStart(2, "0")}</span><span className="tile-name">{product.category}</span><span className="tile-arrow">↗</span></button>)}
        </div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-wrap">
          <div className="section-heading shop-heading"><div><p className="eyebrow">THE ZAARLAY EDIT</p><h2>Made to feel wonderful</h2></div><p>Explore our considered collection of comfort-led essentials.</p></div>
          <div className="filter-row"><div className="category-filters">{categories.map((category) => <button key={category} className={activeCategory === category ? "filter-chip active" : "filter-chip"} onClick={() => setActiveCategory(category)}>{category}</button>)}<button className={showFavoritesOnly ? "filter-chip active" : "filter-chip"} onClick={() => setShowFavoritesOnly((value) => !value)}>♡ Favourites ({favorites.length})</button></div><span className="result-count">{visibleProducts.length} pieces</span></div>
          <div className={showAllProducts ? "product-grid products-expanded" : "product-grid products-limited"}>
            {visibleProducts.map((product, index) => <article className="product-card" key={product.id}>
              <div className={`product-art product-${product.tone.trim()}`}><span className="product-number">Z / {String(index + 1).padStart(2, "0")}</span>{product.imageUrl && <img className="product-card-image" src={product.imageUrl} alt={product.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />}{product.label && <span className="product-label">{product.label}</span>}<div className="product-card-actions"><button type="button" className={favorites.includes(String(product.id)) ? "product-action favorite-action is-favorite" : "product-action favorite-action"} onClick={() => toggleFavorite(product)} aria-label={favorites.includes(String(product.id)) ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`} aria-pressed={favorites.includes(String(product.id))} title={favorites.includes(String(product.id)) ? "Remove from favourites" : "Save to favourites"}>{favorites.includes(String(product.id)) ? "♥" : "♡"}</button><button type="button" className="product-action share-action" onClick={() => void shareProduct(product)} aria-label={`Share ${product.name}`} title="Share product"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg></button></div></div>
              <div className="product-info"><div><p className="product-category">{product.category}</p><h3>{product.name}</h3></div><div className="product-price-wrap"><strong className="product-price">Rs. {money(product.price)}</strong>{product.compareAtPrice && product.compareAtPrice > product.price && <><del className="product-original-price">Rs. {money(product.compareAtPrice)}</del><span className="product-discount">{Math.round((1 - product.price / product.compareAtPrice) * 100)}% OFF</span></>}</div></div>
              <div className={expandedDescriptions.includes(String(product.id)) ? "product-description-wrap expanded" : "product-description-wrap"}><p className="product-description">{product.description}</p><button type="button" className="description-toggle" aria-expanded={expandedDescriptions.includes(String(product.id))} onClick={() => setExpandedDescriptions((items) => items.includes(String(product.id)) ? items.filter((id) => id !== String(product.id)) : [...items, String(product.id)])}>{expandedDescriptions.includes(String(product.id)) ? "Less" : "More"}</button></div>
              <div className="product-bottom"><span>{product.sizes.join(" · ") || "Size details on request"}</span><button type="button" className="product-cart-button" onClick={() => { setSelectedProduct(product); setSelectedSize(product.sizes[0] ?? ""); setSelectedColor(product.variants?.find((variant) => variant.size === product.sizes[0])?.color ?? product.colors[0] ?? "Default"); }}>ADD TO CART <span>＋</span></button></div>
            </article>)}
          </div>
          {((visibleProducts.length > 8) || (visibleProducts.length > 4)) && <div className="explore-products-wrap">{visibleProducts.length > 8 && <button type="button" className="explore-products-button explore-desktop" onClick={() => setShowAllProducts((value) => !value)}>{showAllProducts ? "SHOW LESS" : "EXPLORE ALL PIECES"} <span>{showAllProducts ? "↑" : "↗"}</span></button>}{visibleProducts.length > 4 && <button type="button" className="explore-products-button explore-compact" onClick={() => setShowAllProducts((value) => !value)}>{showAllProducts ? "SHOW LESS" : "EXPLORE ALL PIECES"} <span>{showAllProducts ? "↑" : "↗"}</span></button>}</div>}
          {visibleProducts.length === 0 && <div className="empty-state"><h3>{showFavoritesOnly ? "No favourites saved yet" : "No pieces found"}</h3><p>{showFavoritesOnly ? "Tap the heart on any product to save it here for later." : "Try another search or collection."}</p><button onClick={() => { setSearch(""); setActiveCategory("All"); setShowFavoritesOnly(false); }}> {showFavoritesOnly ? "EXPLORE PRODUCTS" : "CLEAR FILTERS"}</button></div>}
          <p className="catalogue-note">Product visuals are ZAARLAY concept catalogue images. Please confirm that the actual supplier items match before accepting customer orders.</p>
        </div>
      </section>

      <section className="story-section section-wrap" id="story">
        <div className="story-art"><div className="story-circle"><span>Z</span></div><p>SOFTNESS IS A STATEMENT.</p></div>
        <div className="story-copy"><p className="eyebrow">A NOTE FROM ZAARLAY</p><h2>Confidence begins<br /><em>with comfort.</em></h2><p>We believe every woman deserves to feel comfortable, considered and confident — in her own way, every day. ZAARLAY brings together thoughtful essentials and understated elegance, with a focus on the details that make a difference.</p><a href="#shop" className="text-link">Explore the collection ↗</a></div>
      </section>

      <section className="promise-banner"><p className="eyebrow">YOUR COMFORT. YOUR CONFIDENCE.</p><h2>Your everyday,<br /><em>elevated.</em></h2><a href="#shop" className="button-light">SHOP ZAARLAY <span>↗</span></a></section>

      <section className="newsletter section-wrap"><div><p className="eyebrow">A LITTLE LOVE IN YOUR INBOX</p><h2>Join the ZAARLAY family</h2><p>Be the first to discover new arrivals, thoughtful edits and special offers.</p></div><form onSubmit={(event) => event.preventDefault()} className="newsletter-form"><label htmlFor="newsletter-email">Your email address</label><div><input id="newsletter-email" type="email" placeholder="Coming soon" disabled /><button type="submit" aria-label="Newsletter sign-up coming soon" disabled>COMING SOON</button></div><small>Newsletter sign-up will be enabled when the store backend is connected.</small></form></section>

      <footer className="site-footer" id="footer"><div className="footer-main"><div className="footer-brand"><BrandMark /><p>Feel Beautiful. Feel Confident.</p><span>Elegance in every Essence</span></div><div><h4>EXPLORE</h4><a href="#shop">Shop all</a><a href="#shop">New arrivals</a><a href="#story">Our story</a></div><div><h4>HELP & INFO</h4><a href="/faq">FAQs</a><a href="/size-guide">Size guide</a><a href="/shipping">Shipping & delivery</a><a href="/returns">Returns & exchange</a><a href="/track-order">Track order</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms & conditions</a></div><div><h4>GET IN TOUCH</h4><a href="/contact">Contact ZAARLAY</a><p>Pakistan · PKR</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} ZAARLAY. All rights reserved.</span><span>MADE WITH CARE · PAKISTAN</span></div></footer>

      {selectedProduct && <div className="drawer-backdrop options-backdrop" onClick={() => setSelectedProduct(null)}><section className="options-modal" onClick={(event) => event.stopPropagation()} aria-label="Choose product options"><div className="drawer-heading"><div><p className="eyebrow">MAKE IT YOURS</p><h2>{selectedProduct.name}</h2></div><button onClick={() => setSelectedProduct(null)} aria-label="Close options">×</button></div><div className="product-detail-photo" aria-label={selectedProduct.name + " product photograph"}>{selectedProduct.imageUrl && <img src={selectedProduct.imageUrl} alt={selectedProduct.name} onError={(event) => { event.currentTarget.style.display = "none"; }} />}</div><p className="product-description">{selectedProduct.description}</p><label>Choose size</label><div className="option-pills">{selectedProduct.sizes.filter((size) => !selectedProduct.variants?.length || selectedProduct.variants.some((variant) => variant.size === size)).map((size) => <button key={size} className={selectedSize === size ? "chosen" : ""} onClick={() => { setSelectedSize(size); const nextVariant = selectedProduct.variants?.find((variant) => variant.size === size); if (nextVariant) setSelectedColor(nextVariant.color); }}>{size}</button>)}</div><label>Choose colour</label><div className="option-pills">{selectedProduct.colors.filter((color) => !selectedProduct.variants?.length || selectedProduct.variants.some((variant) => variant.color === color && variant.size === selectedSize)).map((color) => <button key={color} className={selectedColor === color ? "chosen" : ""} onClick={() => setSelectedColor(color)}>{color}</button>)}</div><div className="option-price">Rs. {money(selectedProduct.price)}{selectedProduct.compareAtPrice && selectedProduct.compareAtPrice > selectedProduct.price && <><del className="product-original-price">Rs. {money(selectedProduct.compareAtPrice)}</del><span className="product-discount">{Math.round((1 - selectedProduct.price / selectedProduct.compareAtPrice) * 100)}% OFF</span></>}</div><button className="button-primary option-add" onClick={addSelectedProduct}>ADD TO CART <span>＋</span></button><small className="catalogue-note">Final availability is confirmed against live inventory at checkout.</small></section></div>}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()} aria-label="Shopping bag"><div className="drawer-heading"><div><p className="eyebrow">YOUR SELECTION</p><h2>Shopping bag ({cart.length})</h2></div><button onClick={() => setCartOpen(false)} aria-label="Close bag">×</button></div>{cart.length === 0 ? <div className="empty-cart"><span>♡</span><h3>Your bag is waiting</h3><p>Explore the collection and find your new favourites.</p><button onClick={() => setCartOpen(false)}>CONTINUE SHOPPING</button></div> : <><div className="cart-items">{cart.map((line, index) => <div className="cart-item" key={`${line.variantSku}-${index}`}><div className={`cart-thumb product-${line.product.tone.trim()}`} style={line.product.imageUrl ? { backgroundImage: `url("${line.product.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : { backgroundImage: "url('/zaarlay-product-catalog.webp')", backgroundSize: "400% 200%", backgroundPosition: line.product.imagePosition }} /><div><strong>{line.product.name}</strong><small>{line.size} · {line.color} · Qty {line.quantity}</small><b>Rs. {money(line.product.price * line.quantity)}</b></div><button aria-label="Remove item" onClick={() => setCart((items) => items.filter((_, itemIndex) => itemIndex !== index))}>×</button></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><strong>Rs. {money(cartTotal)}</strong></div><small>Delivery charges calculated at checkout.</small><a className="cart-checkout-link" href="/checkout">CONTINUE TO CHECKOUT ↗</a><p>Final stock and pricing are checked securely before an order is accepted.</p></div></>}</aside></div>}
      {shareNotice && <div className="share-toast" role="status" aria-live="polite">{shareNotice}</div>}
      {showBackToTop && <button className="back-to-top" type="button" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑</button>}
    </main>
  );
}
