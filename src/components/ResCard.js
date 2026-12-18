import { Star } from "lucide-react";
import FoodImage from "./FoodImage";

function ResCard({
  image,
  name,
  avgRating,
  cuisines,
  sla,
  areaName,
  aggregatedDiscountInfoV3,
}) {
  const offer = [
    aggregatedDiscountInfoV3?.header,
    aggregatedDiscountInfoV3?.subHeader,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className="restaurant-card">
      <div className="restaurant-photo-wrap">
        <FoodImage className="restaurant-photo" src={image} alt={name} />
        {offer && <span className="restaurant-offer">{offer}</span>}
      </div>
      <div className="restaurant-info">
        <div className="restaurant-name-row">
          <h3>{name}</h3>
          <span className="restaurant-rating">
            <Star size={14} fill="currentColor" aria-hidden="true" />
            {avgRating}
          </span>
        </div>
        <p className="restaurant-meta">{sla?.slaString || "30-35 mins"}</p>
        <p className="restaurant-cuisines">{cuisines?.join(", ")}</p>
        <p className="restaurant-area">{areaName}</p>
      </div>
    </article>
  );
}

export const WithOpenLabel = (RestaurantCard) => {
  return function NewRestaurantCard(props) {
    return (
      <div className="restaurant-card-wrap">
        <span className="new-restaurant-label">NEW</span>
        <RestaurantCard {...props} />
      </div>
    );
  };
};

export default ResCard;
