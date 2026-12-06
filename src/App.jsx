
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation
} from "react-router";

import ProductCatalogue from "./catalogue/ProductCatalogue";
import ITDeskApp from "./itdesk/ITDeskApp";

// Top bar: the two apps read as one brand, the current one is emphasised
function Header() {
  const { pathname } = useLocation();
  const inDesk = pathname.startsWith("/itdesk");

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true" />
          <Link to="/" aria-current={inDesk ? undefined : "page"}>
            Product Catalogue
          </Link>
          <span className="brand__divider" aria-hidden="true" />
          <Link to="/itdesk" aria-current={inDesk ? "page" : undefined}>
            IT Service Desk
          </Link>
        </div>

        <span className="avatar" role="img" aria-label="Signed in as SA">SA</span>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>

      <Header />

      <Routes>
        <Route path="/*" element={<ProductCatalogue />} />
        <Route path="/itdesk/*" element={<ITDeskApp />} />
      </Routes>

      <footer className="site-footer">
        <span>&copy; {new Date().getFullYear()} Product Catalogue &amp; IT Service Desk</span>
        <a href="/images/products/CREDITS.md" target="_blank" rel="noreferrer">
          Product photos: Wikimedia Commons (CC BY-SA)
        </a>
      </footer>

    </BrowserRouter>
  );
}
