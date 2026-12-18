import { useDispatch } from "react-redux";
import {
  clearCart,
  decreaseItem,
  increaseItem,
  removeItem,
} from "../store/cartSlice";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import VegBadge from "../components/VegBadge";
import FoodImage from "../components/FoodImage";

const itemPrice = (item) =>
  (item?.card?.info?.price ?? item?.card?.info?.defaultPrice ?? 0) / 100;

export default function CartPage({ items }) {
  const dispatch = useDispatch();
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + itemPrice(item) * item.quantity,
    0,
  );
  const deliveryCharge = 30;

  const handleRemoveItem = (item) => {
    dispatch(removeItem(item));
    toast.info(`${item.card.info.name} removed from your cart.`);
  };

  const handleClearCart = () => {
    dispatch(clearCart());
    toast.info("Cart cleared.");
  };

  return (
    <main className="page-shell cart-page">
      <header className="page-heading">
        <p className="eyebrow">Almost there</p>
        <h1>Your cart</h1>
        <p>{itemCount} item{itemCount === 1 ? "" : "s"} in your bag</p>
      </header>

      <div className="cart-layout">
        <section className="cart-list" aria-labelledby="cart-items-heading">
          <div className="cart-list-header">
            <h2 id="cart-items-heading">Your items</h2>
            <button
              className="text-button"
              type="button"
              onClick={handleClearCart}
            >
              Clear cart
            </button>
          </div>
          <ul className="cart-items-list">
            {items.map((item) => {
              const info = item.card.info;
              return (
                <li className="cart-item" key={info.id}>
                  <FoodImage
                    src={info.imageId}
                    alt={info.name}
                    className="cart-item-image"
                  />
                  <div className="cart-item-main">
                    <div className="cart-product-details">
                      <div className="cart-product-title">
                        <VegBadge isVeg={info.isVeg === 1} />
                        <h3>{info.name}</h3>
                      </div>
                      <p>
                        {info.orderType === "home-tiffin"
                          ? `${info.planType} plan · ${info.selectedMeals.join(", ")}`
                          : `₹${itemPrice(item).toFixed(0)} each`}
                      </p>
                      {info.orderType === "home-tiffin" && (
                        <p className="cart-item-description">
                          {info.description}
                        </p>
                      )}
                      <div className="quantity-controls" aria-label={`Quantity for ${info.name}`}>
                        <button
                          type="button"
                          aria-label={`Decrease ${info.name} quantity`}
                          onClick={() => dispatch(decreaseItem(info.id))}
                        >
                          −
                        </button>
                        <span aria-live="polite">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${info.name} quantity`}
                          onClick={() => dispatch(increaseItem(info.id))}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-actions">
                      <strong>₹{(itemPrice(item) * item.quantity).toFixed(0)}</strong>
                      <button
                        className="remove-button"
                        type="button"
                        onClick={() => handleRemoveItem(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="order-summary" aria-labelledby="summary-heading">
          <h2 id="summary-heading">Bill details</h2>
          <div className="summary-row">
            <span>Item total</span>
            <span>₹{subtotal.toFixed(0)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery fee</span>
            <span>₹{deliveryCharge}</span>
          </div>
          <div className="summary-row summary-total">
            <span>To pay</span>
            <span>₹{(subtotal + deliveryCharge).toFixed(0)}</span>
          </div>
          <p className="checkout-note">
            This local demo does not collect payment or send a real order.
          </p>
          <Link
            className="primary-button full-width"
            to="/thankyou"
            onClick={() => dispatch(clearCart())}
          >
            Place demo order
          </Link>
        </aside>
      </div>
      <ToastContainer position="bottom-right" autoClose={2500} />
    </main>
  );
}
