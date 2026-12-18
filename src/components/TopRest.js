import { Link } from "react-router-dom";
import ResCard, { WithOpenLabel } from "./ResCard";

const ResCardOpen = WithOpenLabel(ResCard);

function TopRest({ sectionRef, listOfRestaurants, bodyTitle, emptyMessage }) {
  return (
    <section className="restaurant-section" ref={sectionRef}>
      <div className="restaurant-section-header">
        <div>
          <h2>{bodyTitle}</h2>
          <p>Quality picks around Bengaluru, ready when you are.</p>
        </div>
        <span className="restaurant-count">
          {listOfRestaurants.length} places
        </span>
      </div>

      {listOfRestaurants.length ? (
        <div className="restaurant-grid">
          {listOfRestaurants.map(({ info }) => (
            <Link
              key={info.id}
              to={`/restaurants/${info.id}`}
              aria-label={`View ${info.name} menu`}
            >
              {info.isNewlyOnboarded ? (
                <ResCardOpen {...info} />
              ) : (
                <ResCard {...info} />
              )}
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-results">
          <p>{emptyMessage || "No restaurants match these filters."}</p>
        </div>
      )}
    </section>
  );
}

export default TopRest;
