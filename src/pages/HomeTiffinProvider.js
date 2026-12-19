import { Clock3, MapPin, ShieldCheck, Star } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import FoodImage from "../components/FoodImage";
import PlanSelector from "../components/tiffin/PlanSelector";
import WeeklyMenu from "../components/tiffin/WeeklyMenu";
import { tiffinProviders } from "../data/homeTiffinData";
import {
  getProviderLocationDetails,
  providerDeliveryStatusLabels,
} from "../utils/homeTiffinLocation";
import { homeTiffinLocations } from "../data/homeTiffinData";

export default function HomeTiffinProvider() {
  const { providerId } = useParams();
  const routeLocation = useLocation();
  const provider = tiffinProviders.find(({ id }) => id === providerId);
  let savedLocation = null;
  try {
    savedLocation = JSON.parse(
      window.sessionStorage.getItem("home-tiffin-location") || "null",
    );
  } catch {
    savedLocation = null;
  }
  const providerArea = homeTiffinLocations.find(
    ({ area }) => area === provider?.area,
  );
  const deliveryLocation =
    routeLocation.state?.deliveryLocation ||
    savedLocation ||
    (providerArea
      ? { ...providerArea, source: "default", label: `${providerArea.area}, Bengaluru` }
      : null);

  if (!provider) {
    return (
      <main className="page-shell content-page">
        <div className="empty-results">
          <p>That home kitchen is not available in this local demo.</p>
          <Link className="primary-button" to="/home-tiffin">
            Browse Home Corner kitchens
          </Link>
        </div>
      </main>
    );
  }

  const deliveryDetails = getProviderLocationDetails(
    provider,
    deliveryLocation,
  );
  const canOrder = deliveryDetails.deliveryStatus === "available";
  const deliveryMessage =
    deliveryDetails.deliveryStatus === "location-required"
      ? "Choose a delivery location from Home Corner before ordering."
      : deliveryDetails.deliveryStatus === "outside-range"
        ? `This kitchen does not deliver to ${deliveryLocation?.label || "this location"}. Choose a provider within range.`
        : "This kitchen is currently closed. Please try again during its delivery hours.";
  return (
    <main className="page-shell content-page tiffin-detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/home-tiffin">Home Corner</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{provider.name}</span>
      </nav>

      <section className="tiffin-detail-hero">
        <FoodImage
          className="tiffin-detail-image"
          src={provider.image}
          alt={`${provider.name} meals`}
        />
        <div className="tiffin-detail-intro">
          <p className="tiffin-eyebrow">{provider.cuisine}</p>
          <h1>{provider.name}</h1>
          <p>{provider.introduction}</p>
          <div className="tiffin-detail-facts">
            <span>
              <Star size={16} fill="currentColor" aria-hidden="true" />
              {provider.rating.toFixed(1)} ({provider.reviewCount} reviews)
            </span>
            <span>
              <MapPin size={16} aria-hidden="true" />
              {provider.area}, Bengaluru
            </span>
            <span>
              <Clock3 size={16} aria-hidden="true" />
              {provider.deliveryAvailability}
            </span>
            <span
              className={`tiffin-delivery-badge tiffin-delivery-badge-${deliveryDetails.deliveryStatus}`}
            >
              {providerDeliveryStatusLabels[deliveryDetails.deliveryStatus]}
            </span>
            {deliveryDetails.distanceKm !== null && (
              <span>
                {deliveryDetails.distanceKm.toFixed(1)} km · ~
                {provider.estimatedDeliveryMinutes} min
              </span>
            )}
          </div>
          <p className="tiffin-hygiene-note">{provider.hygieneInfo}</p>
          <section className="tiffin-provider-details" aria-label="Provider details">
            <h2>About this kitchen</h2>
            <dl>
              <div>
                <dt>Provider</dt>
                <dd>{provider.name}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{provider.area}, Bengaluru</dd>
              </div>
              <div>
                <dt>Cuisine</dt>
                <dd>{provider.cuisine}</dd>
              </div>
              <div>
                <dt>Meals offered</dt>
                <dd>{provider.mealsAvailable.join(", ")}</dd>
              </div>
              <div>
                <dt>Delivery areas</dt>
                <dd>{provider.serviceableAreas.join(", ")}</dd>
              </div>
              <div>
                <dt>Delivery radius</dt>
                <dd>{provider.deliveryRadiusKm} km</dd>
              </div>
              <div>
                <dt>Estimated delivery</dt>
                <dd>About {provider.estimatedDeliveryMinutes} minutes</dd>
              </div>
            </dl>
            <p className="tiffin-provider-verification">
              <ShieldCheck size={16} aria-hidden="true" />
              Verification, contact and licensing details can be shown here when
              provider accounts are connected.
            </p>
          </section>
        </div>
      </section>

      <section className="tiffin-gallery" aria-label={`${provider.name} food gallery`}>
        {provider.gallery.map((image, index) => (
          <FoodImage
            key={`${provider.id}-gallery-${index}`}
            src={image}
            alt={`${provider.name} homemade meal ${index + 1}`}
          />
        ))}
      </section>

      <WeeklyMenu
        provider={provider}
        weeklyMenu={provider.weeklyMenu}
        menuNotice={provider.menuNotice}
      />

      <PlanSelector
        provider={provider}
        canOrder={canOrder}
        deliveryMessage={deliveryMessage}
        deliveryLocation={deliveryLocation}
      />

      <section className="tiffin-reviews" aria-labelledby="tiffin-reviews-heading">
        <div className="tiffin-section-heading">
          <div>
            <p className="tiffin-eyebrow">From the neighbourhood</p>
            <h2 id="tiffin-reviews-heading">Customer reviews</h2>
          </div>
          <span className="tiffin-rating">
            <Star size={15} fill="currentColor" aria-hidden="true" />
            {provider.rating.toFixed(1)} average
          </span>
        </div>
        <div className="tiffin-review-grid">
          {provider.reviews.map((review) => (
            <article className="tiffin-review-card" key={review.name}>
              <div className="tiffin-review-heading">
                <h3>{review.name}</h3>
                <span>
                  <Star size={13} fill="currentColor" aria-hidden="true" />
                  {review.rating.toFixed(1)}
                </span>
              </div>
              <p>{review.comment}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
