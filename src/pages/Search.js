import { Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import usePopularCuisines from "../hooks/usePopularCuisines";
import useRestaurantSearch from "../hooks/useRestaurantSearch";
import RestaurantCard from "../components/RestaurantCard";

export default function SearchComponent() {
  const [searchParams] = useSearchParams();
  const { title, popularCuisines } = usePopularCuisines();
  const { searchQuery, setSearchQuery, searchResults } = useRestaurantSearch(
    searchParams.get("q") || "",
  );

  return (
    <main className="page-shell content-page">
      <header className="page-heading">
        <p className="eyebrow">Find something delicious</p>
        <h1>Search local restaurants</h1>
        <p>Search by restaurant, cuisine or neighbourhood.</p>
      </header>

      <label className="search-panel search-field">
        <Search size={20} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search restaurants or cuisines"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          aria-label="Search restaurants or cuisines"
        />
      </label>

      <section className="popular-categories" aria-labelledby="popular-title">
        <div className="section-heading">
          <h2 id="popular-title">{title}</h2>
          <p>Tap a cuisine to search</p>
        </div>
        <div className="category-scroller">
          {popularCuisines?.map((item) => (
            <button
              type="button"
              key={item.id}
              className="category-tile"
              onClick={() => setSearchQuery(item.label)}
            >
              <img src={item.imageId} alt="" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      {searchQuery.trim() && (
        <section aria-live="polite">
          <h2 className="results-title">
            Results for “{searchQuery.trim()}”
          </h2>
          {searchResults.length ? (
            <div className="restaurant-grid">
              {searchResults.map((restaurant) => (
                <Link
                  to={`/restaurants/${restaurant.id}`}
                  key={restaurant.id}
                  aria-label={`View ${restaurant.name} menu`}
                >
                  <RestaurantCard restaurant={restaurant} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-results">
              No local restaurants matched that search. Try another restaurant
              or cuisine.
            </div>
          )}
        </section>
      )}
    </main>
  );
}
