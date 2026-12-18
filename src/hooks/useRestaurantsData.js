import {
  banners,
  restaurantCards,
  restaurants,
} from "../data/mockData.js";

function useRestaurantsData() {
  return {
    restaurants,
    bestOffers: restaurantCards,
    collectionItems: banners,
    topRestaurants: restaurantCards,
    restaurantsList: restaurantCards,
  };
}

export default useRestaurantsData;
