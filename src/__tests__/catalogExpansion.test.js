import { renderHook } from "@testing-library/react";
import {
  banners,
  newRestaurants,
  restaurantMenus,
  restaurants,
} from "../data/mockData";
import useRestaurantSearch from "../hooks/useRestaurantSearch";
import cartReducer, { addItem } from "../store/cartSlice";

test("catalog contains 20 unique new restaurants with complete listing data", () => {
  expect(newRestaurants).toHaveLength(20);
  expect(restaurants).toHaveLength(26);
  expect(new Set(newRestaurants.map(({ id }) => id)).size).toBe(20);
  expect(restaurants.every(({ city }) => city === "Bengaluru")).toBe(true);

  newRestaurants.forEach((restaurant) => {
    expect(restaurant.name).toBeTruthy();
    expect(restaurant.cuisines.length).toBeGreaterThan(0);
    expect(Number(restaurant.avgRating)).toBeGreaterThanOrEqual(3.5);
    expect(Number(restaurant.avgRating)).toBeLessThanOrEqual(5);
    expect(restaurant.sla.slaString).toMatch(/\d+-\d+ mins/);
    expect(restaurant.costForTwoMessage).toMatch(/₹\d+ for two/);
    expect(restaurant.areaName).toBeTruthy();
    expect(restaurant.image).toMatch(/^https:\/\/images\.unsplash\.com\//);
  });
});

test("new restaurants each have distinct image-backed dishes associated with their menu", () => {
  const dishes = newRestaurants.flatMap(({ id }) =>
    restaurantMenus[id].categories.flatMap(({ itemCards }) => itemCards),
  );
  const dishIds = dishes.map(({ card }) => card.info.id);

  expect(dishes.length).toBeGreaterThanOrEqual(20);
  expect(new Set(dishIds).size).toBe(dishes.length);

  dishes.forEach(({ card }) => {
    expect(card.info.name).toBeTruthy();
    expect(card.info.description).toBeTruthy();
    expect(card.info.price).toBeGreaterThan(0);
    expect([0, 1]).toContain(card.info.isVeg);
    expect(card.info.imageId).toMatch(
      /^https:\/\/(images\.unsplash\.com|upload\.wikimedia\.org|thumb\.wikimedia\.org)\//,
    );
  });
});

test("Veg Manchurian uses a matching photo and retains license attribution data", () => {
  const manchurian = newRestaurants
    .flatMap(({ id }) =>
      restaurantMenus[id].categories.flatMap(({ itemCards }) => itemCards),
    )
    .find(({ card }) => card.info.name === "Veg Manchurian");

  expect(manchurian.card.info.imageId).toContain("Veg_manchurian_Balls.jpg");
  expect(manchurian.card.info.imageCredit).toMatchObject({
    label: "Fatimahope / Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/File:Veg_manchurian_Balls.jpg",
    license: "CC BY-SA 4.0",
  });
});

test("search finds added dishes and cuisine filters include the new cuisines", () => {
  const { result } = renderHook(() => useRestaurantSearch("Manchurian"));

  expect(result.current.searchResults.map(({ name }) => name)).toContain(
    "Dragon Wok Express",
  );
  expect(banners.map(({ label }) => label)).toEqual(
    expect.arrayContaining([
      "Italian",
      "Mexican",
      "Fast Food",
      "Bakery",
      "Street Food",
      "Pizzas",
      "Salad",
      "Rolls",
      "Paratha",
      "Shawarma",
      "Khichdi",
    ]),
  );
});

test("a new menu item keeps its restaurant-specific cart identity", () => {
  const item =
    restaurantMenus["napoli-oven"].categories[0].itemCards[0];
  const cart = cartReducer(undefined, addItem(item));
  const updatedCart = cartReducer(cart, addItem(item));

  expect(updatedCart.items).toHaveLength(1);
  expect(updatedCart.items[0].card.info.name).toBe("Margherita Pizza");
  expect(updatedCart.items[0].card.info.id).toBe("napoli-oven-margherita-pizza");
  expect(updatedCart.items[0].quantity).toBe(2);
});
