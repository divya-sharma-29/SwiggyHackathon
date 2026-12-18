import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowRight,
  MapPin,
  Search,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import {
  banners,
  newRestaurants,
  restaurantCards,
  restaurantMenus,
  restaurants,
} from "../data/mockData.js";
import { filterRestaurants } from "../utils/filterRestaurants.js";
import Banner from "./Banner.js";
import FilterRes from "./FilterRes.js";
import FoodImage from "./FoodImage.js";
import TopRest from "./TopRest.js";

const categoryAliases = {
  cakes: ["cake", "bakery", "dessert"],
  dessert: ["dessert", "bakery", "cake"],
  "ice cream": ["ice cream", "dessert", "bakery"],
  dosa: ["dosa", "south indian"],
  noodles: ["noodle", "chinese"],
  pasta: ["pasta", "italian"],
  kebab: ["kebab", "north indian", "punjabi"],
  tea: ["tea", "chai"],
  idli: ["idli", "south indian"],
  pastry: ["pastry", "bakery", "dessert"],
  "north indian": ["north indian", "punjabi"],
  "south indian": ["south indian"],
  "fast food": ["fast food", "burger"],
  "street food": ["street food", "chaat"],
  pizzas: ["pizza", "italian"],
  paratha: ["paratha", "punjabi", "north indian"],
  salad: ["salad", "healthy"],
  shawarma: ["shawarma", "arabian"],
  rolls: ["roll", "wrap", "fast food"],
  khichdi: ["khichdi"],
};

const normalizeCategory = (value) => value.toLowerCase().trim();
const restaurantsWithSpecificMenus = new Set(
  newRestaurants.map(({ id }) => id),
);

function matchesCategory(info, selectedCategory) {
  const category = normalizeCategory(selectedCategory);
  const terms = categoryAliases[category] || [category.replace(/s$/, "")];
  const cuisineMatches = info.cuisines.some((cuisine) => {
    const normalizedCuisine = normalizeCategory(cuisine).replace(/s$/, "");
    return terms.some((term) => normalizedCuisine.includes(term));
  });

  if (cuisineMatches) return true;
  if (!restaurantsWithSpecificMenus.has(info.id)) return false;

  return restaurantMenus[info.id]?.categories.some(({ itemCards }) =>
    itemCards.some(({ card }) => {
      const dishText = `${card.info.name} ${card.info.description}`.toLowerCase();
      return terms.some((term) => dishText.includes(term));
    }),
  );
}

const Body = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [activeFilters, setActiveFilters] = useState([]);
  const [searchText, setSearchText] = useState("");
  const restaurantSectionRef = useRef(null);

  const visibleRestaurants = useMemo(() => {
    const categoryMatches = selectedCategory
      ? restaurantCards.filter(({ info }) =>
          matchesCategory(info, selectedCategory),
        )
      : restaurantCards;

    return filterRestaurants(categoryMatches, activeFilters);
  }, [activeFilters, selectedCategory]);

  useEffect(() => {
    if (selectedCategory) {
      restaurantSectionRef.current?.scrollIntoView?.({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedCategory]);

  const handleToggleFilter = (filterId) => {
    setActiveFilters((current) =>
      current.includes(filterId)
        ? current.filter((filter) => filter !== filterId)
        : [...current, filterId],
    );
  };

  const handleSelectCategory = (category) => {
    setSelectedCategory((current) => (current === category ? "" : category));
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setActiveFilters([]);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchText.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  };

  return (
    <main className="home-page">
      <section className="swiggy-hero">
        <div className="hero-inner">
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art-orbit" />
            <FoodImage
              className="hero-food-image"
              src={restaurants[0].image}
              alt=""
            />
            <span className="hero-art-badge">
              <Utensils size={18} />
            </span>
          </div>
          <div className="hero-content">
            <p className="hero-kicker">Explore neighbourhood favourites</p>
            <h1>
              Find your next great meal
              <br />
              from restaurants around you.
            </h1>
            <div className="hero-search-row">
              <div className="hero-location" aria-label="Delivery location: Bengaluru">
                <MapPin size={22} aria-hidden="true" />
                <span>
                  <small>Delivering to</small>
                  <strong>Bengaluru</strong>
                </span>
              </div>
              <form className="hero-search-form" onSubmit={handleSearch}>
                <input
                  type="search"
                  placeholder="Search for restaurant, item or more"
                  aria-label="Search for restaurant, item or more"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                />
                <button type="submit" aria-label="Search">
                  <Search size={20} aria-hidden="true" />
                </button>
              </form>
            </div>
            <div className="hero-shortcuts">
              <Link to="/offers">
                <span>Offers near you</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/search">
                <span>Explore restaurants</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/cart">
                <ShoppingBag size={16} aria-hidden="true" />
                <span>Your cart</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="page-shell home-content">
        <Banner
          banners={banners}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />
        <FilterRes
          activeFilters={activeFilters}
          onToggle={handleToggleFilter}
        />
        <TopRest
          sectionRef={restaurantSectionRef}
          listOfRestaurants={visibleRestaurants}
          bodyTitle={
            selectedCategory
              ? `${selectedCategory} restaurants`
              : "Top restaurants near you"
          }
          emptyMessage="No local restaurants match this selection. Clear filters to browse all."
        />
        {(selectedCategory || activeFilters.length > 0) && (
          <button className="text-button" type="button" onClick={clearFilters}>
            Clear all filters
          </button>
        )}
      </div>
    </main>
  );
};

export default Body;
