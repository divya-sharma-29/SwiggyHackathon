import { useMemo, useState } from "react";
import { restaurantCards } from "../data/mockData.js";
import { filterRestaurants } from "../utils/filterRestaurants.js";
import FilterRes from "../components/FilterRes.js";
import TopRest from "../components/TopRest.js";

function Offers() {
  const [activeFilters, setActiveFilters] = useState([]);
  const restaurants = useMemo(() => {
    const withOffers = restaurantCards.filter(
      ({ info }) => info.aggregatedDiscountInfoV3?.header,
    );
    return filterRestaurants(withOffers, activeFilters);
  }, [activeFilters]);

  const handleToggleFilter = (filterId) => {
    setActiveFilters((current) =>
      current.includes(filterId)
        ? current.filter((filter) => filter !== filterId)
        : [...current, filterId],
    );
  };

  return (
    <main className="page-shell content-page">
      <header className="page-heading">
        <p className="eyebrow">Good food, better value</p>
        <h1>Offers for every craving</h1>
        <p>Browse local restaurants with a little something extra.</p>
      </header>
      <FilterRes
        activeFilters={activeFilters}
        onToggle={handleToggleFilter}
      />
      <TopRest
        listOfRestaurants={restaurants}
        bodyTitle="Restaurants with offers"
        emptyMessage="No restaurants with offers match these filters."
      />
    </main>
  );
}

export default Offers;
