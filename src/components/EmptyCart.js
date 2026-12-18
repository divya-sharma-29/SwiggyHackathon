import { Link } from "react-router-dom";
import EMPTYCART from "../images/EMPTYCART.png";

function EmptyCart() {
  return (
    <main className="page-shell cart-page">
      <section className="empty-cart">
        <img src={EMPTYCART} alt="" />
        <h1>Your cart is empty</h1>
        <p>Browse local restaurants and find something you love.</p>
        <Link className="primary-button" to="/">
          Browse restaurants
        </Link>
      </section>
    </main>
  );
}

export default EmptyCart;
