import { useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useParams } from "react-router";
import { CartProvider, useCart } from "./CartContext";
import { useProducts } from "./useProducts";
import { EmptyState, PageHead } from "../components";
import { chipTone, money } from "../format";
import {
  ArrowLeftIcon, CartIcon, MinusIcon, PlusIcon, SearchIcon, StoreIcon, TrashIcon
} from "../NavIcons";

// Photo lives in public/images/products, named after the product ("Desk lamp" -> desk-lamp.jpg)
function ProductImage({ product }) {
  const slug = product.name.toLowerCase().trim().replace(/\s+/g, "-");
  return (
    <div className="product-image">
      <img
        src={"/images/products/" + slug + ".jpg"}
        alt={product.name}
        loading="lazy"
        onError={event => { event.currentTarget.style.display = "none"; }}
      />
    </div>
  );
}

function CategoryChip({ category }) {
  if (!category) return null;
  return <span className={"chip chip--" + chipTone(category)}>{category}</span>;
}

// - 2 + control, shared by cards, the detail page and the cart
function Stepper({ product, quantity }) {
  const { adjust } = useCart();
  return (
    <div className="stepper" role="group" aria-label={"Quantity of " + product.name}>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => adjust(product, -1)}
        aria-label={"Remove one " + product.name}
      >
        <MinusIcon size={16} />
      </button>
      <span className="stepper__value" aria-live="polite">{quantity}</span>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => adjust(product, 1)}
        aria-label={"Add one " + product.name}
      >
        <PlusIcon size={16} />
      </button>
    </div>
  );
}

function quantityInCart(lines, product) {
  const line = lines.find(item => item.id === product.id);
  return line ? line.quantity : 0;
}

// Lesson 1: one card per product, driven by the `product` prop
function ProductCard({ product }) {
  const { lines, adjust } = useCart();
  const inCart = quantityInCart(lines, product);
  return (
    <article className="card product-card">
      {/* Lesson 4: each product has its own URL */}
      <Link
        to={"/products/" + product.id}
        className="product-card__media"
        tabIndex={-1}
        aria-hidden="true"
      >
        <ProductImage product={product} />
      </Link>
      <div className="product-card__body">
        <CategoryChip category={product.category} />
        <h2><Link to={"/products/" + product.id}>{product.name}</Link></h2>
        <div className="product-card__foot">
          <span className="price">{money(product.price)}</span>
          {inCart > 0 ? (
            <Stepper product={product} quantity={inCart} />
          ) : (
            <button className="btn btn--sm" onClick={() => adjust(product, 1)}>
              <CartIcon size={16} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

// Lesson 2: search + category filter, calculated from state on every render
function Catalogue({ products }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(products.map(product => product.category))];
  const visible = products.filter(product =>
    product.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (category === "All" || product.category === category)
  );
  const filtering = query.trim() !== "" || category !== "All";

  function clearFilters() {
    setQuery("");
    setCategory("All");
  }

  function countIn(name) {
    return name === "All"
      ? products.length
      : products.filter(product => product.category === name).length;
  }

  return (
    <main className="page">
      <PageHead
        title="Product catalogue"
        subtitle={
          filtering
            ? "Showing " + visible.length + " of " + products.length + " products"
            : products.length + " products to browse"
        }
      />

      <div className="card toolbar">
        <label className="search">
          <span className="sr-only">Search products</span>
          <SearchIcon size={18} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search products..."
          />
        </label>

        <div className="pills" role="group" aria-label="Category">
          {categories.map(name => (
            <button
              key={name}
              type="button"
              className="pill"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {name}<span className="pill__count">{countIn(name)}</span>
            </button>
          ))}
        </div>

        {filtering && (
          <button className="btn btn--ghost btn--sm toolbar__clear" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={26} />}
          title="No matching products"
          text="Try a different search term or pick another category."
        >
          <button className="btn btn--ghost" onClick={clearFilters}>Clear filters</button>
        </EmptyState>
      ) : (
        <div className="grid">
          {visible.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

// Lesson 4: read the id from the URL and find the matching product
function ProductDetail({ products }) {
  const { id } = useParams();
  const { lines, adjust } = useCart();
  const product = products.find(item => String(item.id) === id);

  if (!product) {
    return (
      <main className="page page--narrow">
        <EmptyState
          icon={<StoreIcon size={26} />}
          title="Product not found"
          text="This product may have been removed."
        >
          <Link to="/" className="btn">Browse products</Link>
        </EmptyState>
      </main>
    );
  }

  const inCart = quantityInCart(lines, product);

  return (
    <main className="page">
      <Link to="/" className="back-link">
        <ArrowLeftIcon size={16} /> Back to catalogue
      </Link>

      <article className="card detail">
        <div className="detail__media">
          <ProductImage product={product} />
        </div>

        <div className="detail__info">
          <CategoryChip category={product.category} />
          <h1>{product.name}</h1>
          <p className="price price--lg">{money(product.price)}</p>

          <div className="detail__actions">
            {inCart > 0 ? (
              <>
                <Stepper product={product} quantity={inCart} />
                <Link to="/cart" className="btn btn--ghost">
                  <CartIcon size={16} /> View cart
                </Link>
              </>
            ) : (
              <button className="btn btn--lg" onClick={() => adjust(product, 1)}>
                <CartIcon size={18} /> Add to cart
              </button>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}

// Lesson 5: the cart page reads the same shared list as the header
function Cart() {
  const { lines, adjust } = useCart();
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const units = lines.reduce((sum, line) => sum + line.quantity, 0);

  if (!lines.length) {
    return (
      <main className="page page--narrow">
        <PageHead title="Your cart" />
        <EmptyState
          icon={<CartIcon size={26} />}
          title="Your cart is empty"
          text="Add a few products and they will show up here."
        >
          <Link to="/" className="btn">Browse products</Link>
        </EmptyState>
      </main>
    );
  }

  return (
    <main className="page">
      <PageHead
        title="Your cart"
        subtitle={lines.length + (lines.length === 1 ? " product" : " different products") +
          " · " + units + (units === 1 ? " item" : " items")}
      />

      <div className="cart-layout">
        <ul className="cart-list">
          {lines.map(line => (
            <li key={line.id} className="card cart-item">
              <Link to={"/products/" + line.id} className="cart-item__media" aria-hidden="true" tabIndex={-1}>
                <ProductImage product={line} />
              </Link>

              <div className="cart-item__info">
                <h2><Link to={"/products/" + line.id}>{line.name}</Link></h2>
                <div className="cart-item__meta">
                  <CategoryChip category={line.category} />
                  <span className="muted">{money(line.price)} each</span>
                </div>
              </div>

              <Stepper product={line} quantity={line.quantity} />

              <strong className="cart-item__total">{money(line.price * line.quantity)}</strong>

              <button
                className="icon-btn"
                onClick={() => adjust(line, -line.quantity)}
                aria-label={"Remove " + line.name + " from cart"}
                title="Remove"
              >
                <TrashIcon size={18} />
              </button>
            </li>
          ))}
        </ul>

        <aside className="card summary">
          <h2>Order summary</h2>
          <div className="summary__row">
            <span>Items ({units})</span>
            <span>{money(total)}</span>
          </div>
          <div className="summary__row summary__total">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>
          <Link to="/" className="btn btn--ghost btn--block">Continue shopping</Link>
        </aside>
      </div>
    </main>
  );
}

function ProductSkeleton() {
  return (
    <main className="page">
      <PageHead title="Product catalogue" subtitle="Loading products..." />
      <div className="grid" aria-hidden="true">
        {[1, 2, 3, 4].map(item => <div key={item} className="card skeleton" />)}
      </div>
      <span className="sr-only" role="status">Loading products</span>
    </main>
  );
}

function Shop() {
  const { lines } = useCart();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const { products, status, retry } = useProducts();
  const { pathname } = useLocation();
  // "Catalogue" stays highlighted on product pages, "Cart" only on the cart
  const inCart = pathname.startsWith("/cart");

  if (status === "loading") return <ProductSkeleton />;
  if (status === "error") {
    return (
      <main className="page page--narrow">
        <div className="notice notice--error" role="alert">
          Cannot load products.
          <button className="btn btn--sm" onClick={retry}>Retry</button>
        </div>
      </main>
    );
  }

  return (
    <>
      <nav aria-label="Shop">
        <NavLink to="/" className={() => (inCart ? "" : "active")}>
          <StoreIcon /> Catalogue
        </NavLink>
        <NavLink to="/cart" className={() => (inCart ? "active" : "")}>
          <CartIcon /> Cart
          {count > 0 && <span className="nav-badge">{count}</span>}
        </NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Catalogue products={products} />} />
        <Route path="products/:id" element={<ProductDetail products={products} />} />
        <Route path="cart" element={<Cart />} />
        <Route
          path="*"
          element={
            <main className="page page--narrow">
              <EmptyState
                icon={<StoreIcon size={26} />}
                title="Page not found"
                text="We could not find what you were looking for."
              >
                <Link to="/" className="btn">Back to catalogue</Link>
              </EmptyState>
            </main>
          }
        />
      </Routes>
    </>
  );
}

export default function ProductCatalogue() {
  return (
    <CartProvider>
      <Shop />
    </CartProvider>
  );
}
