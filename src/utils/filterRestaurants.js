export const restaurantFilters = [
  { id: "fast", label: "Fast delivery" },
  { id: "rating", label: "Rating 4.0+" },
  { id: "budget", label: "Under ₹500 for two" },
];

export function filterRestaurants(restaurants, activeFilters) {
  return restaurants.filter(({ info }) =>
    activeFilters.every((filter) => {
      if (filter === "fast") {
        const deliveryTimes = info.sla?.slaString?.match(/\d+/g);
        const maximumDeliveryTime = deliveryTimes
          ? Number(deliveryTimes[deliveryTimes.length - 1])
          : Number.POSITIVE_INFINITY;
        return maximumDeliveryTime <= 30;
      }

      if (filter === "rating") {
        return Number(info.avgRating) >= 4;
      }

      if (filter === "budget") {
        const cost = Number(
          info.costForTwoMessage?.replace(/[^\d]/g, "") || 0,
        );
        return cost > 0 && cost <= 500;
      }

      return true;
    }),
  );
}
