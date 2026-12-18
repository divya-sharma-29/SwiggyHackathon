import { useMemo, useState } from "react";
import { restaurantMenus, restaurants } from "../data/mockData.js";

const useRestaurantSearch = (initialQuery = "") => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    return restaurants.filter((restaurant) => {
      const restaurantMatches = [
        restaurant.name,
        restaurant.areaName,
        ...restaurant.cuisines,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      const menuMatches = restaurantMenus[restaurant.id]?.categories.some(
        ({ itemCards }) =>
          itemCards.some(({ card }) =>
            [card.info.name, card.info.description]
              .join(" ")
              .toLowerCase()
              .includes(query),
          ),
      );

      return restaurantMatches || menuMatches;
    });
  }, [searchQuery]);

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    loading: false,
    error: null,
  };
};

export default useRestaurantSearch;
