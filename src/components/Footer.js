import { Link } from "react-router-dom";
import swiggyLogo from "../images/logo.svg";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-about">
          <Link className="brand-link footer-brand" to="/">
            <span className="brand-mark">
              <img className="brand-logo" src={swiggyLogo} alt="" />
            </span>
            <span>Swiggy</span>
          </Link>
          <p>Discover local favourites and order something delicious.</p>
        </div>
        <div>
          <h2>Explore</h2>
          <Link to="/">Restaurants</Link>
          <Link to="/search">Search dishes</Link>
          <Link to="/offers">Offers</Link>
        </div>
        <div>
          <h2>Need a hand?</h2>
          <Link to="/help">Help &amp; support</Link>
          <Link to="/cart">Your cart</Link>
          <Link to="/sign-in">Your profile</Link>
        </div>
      </div>
      <div className="footer-bottom">
        Swiggy · Local food ordering demo · No real order or payment is processed
      </div>
    </footer>
  );
}

export default Footer;
