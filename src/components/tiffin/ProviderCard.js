import { MapPin, Star } from "lucide-react";
import { Link } from "react-router-dom";
import FoodImage from "../FoodImage";

export default function ProviderCard({
  provider,
  compared,
  onCompare,
  compareDisabled,
}) {
  return (
    <article className="tiffin-provider-card">
      <FoodImage
        className="tiffin-provider-image"
        src={provider.image}
        alt={`${provider.name} home-cooked meal`}
      />
      <div className="tiffin-provider-content">
        <div className="tiffin-provider-heading">
          <div>
            <p className="tiffin-eyebrow">{provider.cuisine}</p>
            <h3>{provider.name}</h3>
          </div>
          <span className="tiffin-rating">
            <Star size={15} fill="currentColor" aria-hidden="true" />
            {provider.rating.toFixed(1)}
          </span>
        </div>
        <p className="tiffin-location">
          <MapPin size={15} aria-hidden="true" />
          {provider.area}, Bengaluru
        </p>
        <p className="tiffin-provider-intro">{provider.introduction}</p>
        <div className="tiffin-provider-prices">
          <span>₹{provider.pricePerMeal} / meal</span>
          <span>₹{provider.weeklySubscriptionPrice} / week</span>
          <span>₹{provider.monthlySubscriptionPrice} / month</span>
        </div>
        <div className="tiffin-provider-tags">
          <span>
            {provider.vegetarian ? "Vegetarian only" : "Veg & non-veg"}
          </span>
          {provider.jainFriendly && <span>Jain-friendly</span>}
          {provider.mealsAvailable.map((meal) => (
            <span key={meal}>{meal}</span>
          ))}
        </div>
        <p className="tiffin-card-hygiene">{provider.hygieneInfo}</p>
        <div className="tiffin-provider-footer">
          <Link
            className="primary-button"
            to={`/home-tiffin/${provider.id}`}
          >
            View menu & plans
          </Link>
          <label className="tiffin-compare-option">
            <input
              type="checkbox"
              checked={compared}
              disabled={compareDisabled && !compared}
              onChange={() => onCompare(provider.id)}
            />
            Compare
          </label>
        </div>
        <p className="tiffin-review-count">
          {provider.reviewCount.toLocaleString()} customer reviews ·{" "}
          {provider.deliveryAvailability}
        </p>
      </div>
    </article>
  );
}
