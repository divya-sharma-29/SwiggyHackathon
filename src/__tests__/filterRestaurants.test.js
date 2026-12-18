import { restaurantCards } from "../data/mockData";
import { filterRestaurants } from "../utils/filterRestaurants";

test("fast delivery uses the upper end of each displayed delivery range", () => {
  const results = filterRestaurants(restaurantCards, ["fast"]);

  expect(results.map(({ info }) => info.name)).toEqual([
    "Domino's Pizza",
    "Sweet Truth - Cake and Desserts",
    "Thambi Biryani Kadai",
    "Madras Tiffin Company",
    "Burger Junction",
    "Oven Fresh Bakery",
    "Bengaluru Street Eats",
    "Bombay Chaat House",
    "Dosa Express",
    "ChocoCraft Patisserie",
    "Masala Junction Cafe",
  ]);
});

test("active restaurant filters are applied together", () => {
  const results = filterRestaurants(restaurantCards, ["fast", "budget"]);

  expect(results.map(({ info }) => info.name)).toEqual([
    "Domino's Pizza",
    "Sweet Truth - Cake and Desserts",
    "Thambi Biryani Kadai",
    "Madras Tiffin Company",
    "Burger Junction",
    "Oven Fresh Bakery",
    "Bengaluru Street Eats",
    "Bombay Chaat House",
    "Dosa Express",
    "ChocoCraft Patisserie",
    "Masala Junction Cafe",
  ]);
});
