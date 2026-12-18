import { Clock3, MapPin, Star } from "lucide-react";
import { Link } from "react-router-dom";
import FoodImage from "../FoodImage";
import { providerDeliveryStatusLabels } from "../../utils/homeTiffinLocation";

export default function ProviderCard({
  provider,
  compared,
  onCompare,
  compareDisabled,
  isNearest,
  location,
}) {
  return (
    <article className={`tiffin-provider-card tiffin-provider-card-${provider.deliveryStatus}`}>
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
        <div className="tiffin-provider-location-facts">
          <span>
            {provider.distanceKm === null
              ? "Set a location to see distance"
              : `${provider.distanceKm.toFixed(1)} km away`}
          </span>
          <span>
            <Clock3 size={14} aria-hidden="true" />
            ~{provider.estimatedDeliveryMinutes} min
          </span>
        </div>
        <div className="tiffin-provider-statuses">
          <span
            className={`tiffin-delivery-badge tiffin-delivery-badge-${provider.deliveryStatus}`}
          >
            {isNearest
              ? "Nearest Provider"
              : providerDeliveryStatusLabels[provider.deliveryStatus]}
          </span>
          {provider.deliveryStatus === "available" && provider.rating >= 4.7 && (
            <span className="tiffin-popular-badge">Popular Near You</span>
          )}
        </div>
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
          <span>7-day menu available</span>
        </div>
        <p className="tiffin-card-hygiene">{provider.hygieneInfo}</p>
        <div className="tiffin-provider-footer">
          <Link
            className="primary-button"
            to={`/home-tiffin/${provider.id}`}
            state={{ deliveryLocation: location }}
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
