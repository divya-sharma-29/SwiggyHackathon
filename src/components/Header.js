import { useContext, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BadgePercent,
  LifeBuoy,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  Soup,
  UserRound,
  X,
} from "lucide-react";
import UserContext from "../context/UserContext";
import { useSelector } from "react-redux";
import swiggyLogo from "../images/logo.svg";

const navigation = [
  { to: "/search", label: "Search", icon: Search },
  { to: "/home-tiffin", label: "Home Corner", icon: Soup },
  { to: "/offers", label: "Offers", icon: BadgePercent },
  { to: "/help", label: "Help", icon: LifeBuoy },
  { to: "/sign-in", label: "Sign In", icon: UserRound },
  { to: "/cart", label: "Cart", icon: ShoppingBag },
];

function Header() {
  const { loggedInUser } = useContext(UserContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const cartCount = useSelector((store) =>
    store.cart.items.reduce((count, item) => count + item.quantity, 0),
  );

  const renderLinks = (mobile = false) =>
    navigation.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        onClick={() => setMenuOpen(false)}
        className={({ isActive }) =>
          `${mobile ? "drawer-nav-link" : "nav-link"}${isActive ? " active" : ""}`
        }
      >
        <Icon size={18} aria-hidden="true" />
        <span>{label === "Sign In" && loggedInUser ? loggedInUser : label}</span>
        {label === "Cart" && cartCount > 0 && (
          <span className="nav-cart-count">{cartCount}</span>
        )}
      </NavLink>
    ));

  if (isHome) {
    return (
      <header className="site-header official-header">
        <div className="header-inner official-header-inner">
          <Link className="brand-link" to="/" aria-label="Swiggy home">
            <span className="brand-mark">
              <img className="brand-logo" src={swiggyLogo} alt="" />
            </span>
            <span>Swiggy</span>
          </Link>
          <nav className="official-nav" aria-label="Main navigation">
            <a href="#corporate">Swiggy Corporate</a>
            <a href="#partner">Partner with us</a>
            <a className="get-app-link" href="#get-app">Get the App <span aria-hidden="true">↗</span></a>
            <Link className="sign-in-link" to="/sign-in">
              {loggedInUser ? "Account" : "Sign in"}
            </Link>
          </nav>
          <button
            className="menu-toggle"
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={21} />
          </button>
        </div>
        {menuOpen && (
          <div
            className="drawer-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) setMenuOpen(false);
            }}
          >
            <aside className="mobile-drawer" aria-label="Mobile navigation">
              <div className="drawer-heading">
                <Link className="brand-link" to="/" onClick={() => setMenuOpen(false)}>
                  <span className="brand-mark"><img className="brand-logo" src={swiggyLogo} alt="" /></span>
                  <span>Swiggy</span>
                </Link>
                <button className="drawer-close" type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              <nav className="drawer-nav" aria-label="Mobile navigation links">
                <a href="#corporate" onClick={() => setMenuOpen(false)}>Swiggy Corporate</a>
                <a href="#partner" onClick={() => setMenuOpen(false)}>Partner with us</a>
                <a href="#get-app" onClick={() => setMenuOpen(false)}>Get the App</a>
                <Link to="/sign-in" onClick={() => setMenuOpen(false)}>Sign in</Link>
              </nav>
            </aside>
          </div>
        )}
      </header>
    );
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand-link" to="/" aria-label="Swiggy home">
          <span className="brand-mark">
            <img className="brand-logo" src={swiggyLogo} alt="" />
          </span>
          <span>Swiggy</span>
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          {renderLinks()}
        </nav>

        <button
          className="menu-toggle"
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={21} />
        </button>
      </div>

      {menuOpen && (
        <div
          className="drawer-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setMenuOpen(false);
          }}
        >
          <aside className="mobile-drawer" aria-label="Mobile navigation">
            <div className="drawer-heading">
              <Link
                className="brand-link"
                to="/"
                onClick={() => setMenuOpen(false)}
              >
                <span className="brand-mark">
                  <img className="brand-logo" src={swiggyLogo} alt="" />
                </span>
                <span>Swiggy</span>
              </Link>
              <button
                className="drawer-close"
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <p className="drawer-location">
              <MapPin size={16} aria-hidden="true" />
              Delivering to <strong>Bengaluru</strong>
            </p>
            <nav className="drawer-nav" aria-label="Mobile navigation links">
              {renderLinks(true)}
            </nav>
          </aside>
        </div>
      )}
    </header>
  );
}

export default Header;
