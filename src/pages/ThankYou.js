import { Link } from "react-router-dom";
import orderConfirmed from "../images/order-confirmed.svg";

const ThankYou = () => (
  <main className="page-shell confirmation-page">
    <img src={orderConfirmed} alt="" />
    <p className="eyebrow">Demo order placed</p>
    <h1>Thanks for your order!</h1>
    <p>
      Your demo order is confirmed. No restaurant was contacted and no payment
      was taken.
    </p>
    <div className="tracking-steps" aria-label="Demo order progress">
      <span className="tracking-step">Order confirmed</span>
      <span className="tracking-step">Preparing your food</span>
      <span className="tracking-step">Ready for delivery</span>
    </div>
    <Link className="primary-button" to="/">
      Back to restaurants
    </Link>
  </main>
);

export default ThankYou;
