import { Clock8, IndianRupee, ShoppingBag, Star } from "lucide-react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import FoodImage from "../components/FoodImage";
import ResCategory from "../components/ResCategory";
import useResMenu from "../hooks/useResMenu";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ResMenu = () => {
  const { resId } = useParams();
  const menu = useResMenu(resId);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((count, item) => count + item.quantity, 0),
  );

  if (!menu) {
    return (
      <main className="page-shell empty-results">
        <p>That restaurant is not in this local demo.</p>
        <Link className="text-button" to="/">
          Browse local restaurants
        </Link>
      </main>
    );
  }

  const { restaurant, categories } = menu;
  const {
    name,
    cuisines,
    city,
    sla,
    areaName,
    avgRating,
    totalRatings,
    costForTwoMessage,
    feeDetails,
    image,
  } = restaurant;
  const imageCredits = categories
    .flatMap((category) => category.itemCards || [])
    .map((item) => item?.card?.info)
    .filter((info) => info?.imageCredit);

  return (
    <main className="page-shell menu-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span>{city}, {areaName}</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{name}</span>
      </nav>

      <section className="menu-restaurant-card">
        <FoodImage className="menu-restaurant-image" src={image} alt={name} />
        <div className="menu-restaurant-details">
          <p className="eyebrow">{areaName}, {city}</p>
          <h1>{name}</h1>
          <p>{cuisines?.join(", ")}</p>
          <p>
            {feeDetails?.message || "Delivery details available at checkout"}
            {sla?.lastMileTravelString && ` · ${sla.lastMileTravelString}`}
          </p>
          <div className="menu-rating-row">
            <span className="menu-rating">
              <Star size={15} fill="currentColor" aria-hidden="true" />
              {avgRating}
            </span>
            <span>{totalRatings}+ ratings</span>
          </div>
          <div className="menu-facts">
            <span><Clock8 size={16} aria-hidden="true" /> {sla?.slaString}</span>
            <span><IndianRupee size={16} aria-hidden="true" /> {costForTwoMessage}</span>
          </div>
        </div>
      </section>

      <div className="menu-columns">
        <section aria-labelledby="menu-heading">
          <h2 className="menu-heading" id="menu-heading">Menu</h2>
          {categories.map((category) => (
            <ResCategory key={category.title} data={category} />
          ))}
        </section>
        <aside className="menu-cart-card">
          <ShoppingBag size={22} aria-hidden="true" />
          <h3>Your cart</h3>
          <p>
            {cartCount
              ? `${cartCount} item${cartCount === 1 ? "" : "s"} added`
              : "Add a dish to get started."}
          </p>
          <Link className="primary-button full-width" to="/cart">
            View cart
          </Link>
        </aside>
      </div>
      {imageCredits.length > 0 && (
        <details className="menu-image-credits">
          <summary>Image credits</summary>
          <ul>
            {imageCredits.map((info) => (
              <li key={info.id}>
                {info.name}:{" "}
                <a href={info.imageCredit.source} target="_blank" rel="noreferrer">
                  {info.imageCredit.label}
                </a>
                {" · "}
                <a
                  href={info.imageCredit.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {info.imageCredit.license}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
      <ToastContainer position="bottom-right" autoClose={2500} />
    </main>
  );
};

export default ResMenu;
