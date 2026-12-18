import { fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import PlanSelector from "../components/tiffin/PlanSelector";
import {
  homeTiffinCategories,
  tiffinProviders,
} from "../data/homeTiffinData";
import cartReducer from "../store/cartSlice";

const renderPlanSelector = (provider) => {
  const store = configureStore({
    reducer: { cart: cartReducer },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <PlanSelector provider={provider} />
      </MemoryRouter>
    </Provider>,
  );

  return store;
};

test("home tiffin data includes 12 cuisines and complete weekly menus for 24 providers", () => {
  expect(homeTiffinCategories).toHaveLength(12);
  expect(tiffinProviders).toHaveLength(24);
  expect(tiffinProviders.every(({ city }) => city === "Bengaluru")).toBe(true);
  expect(tiffinProviders.some(({ vegetarian }) => vegetarian)).toBe(true);
  expect(tiffinProviders.some(({ vegetarian }) => !vegetarian)).toBe(true);

  tiffinProviders.forEach((provider) => {
    expect(provider.weeklyMenu).toHaveLength(7);
    expect(provider.weeklyMenu.map(({ day }) => day)).toEqual([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ]);
    provider.weeklyMenu.forEach(({ meals }) => {
      expect(Object.keys(meals)).toEqual(["breakfast", "lunch", "dinner"]);
      Object.values(meals).forEach(({ available, dish }) => {
        expect(typeof available).toBe("boolean");
        expect(dish).toEqual(available ? expect.any(String) : "");
        if (available) expect(dish.length).toBeGreaterThan(0);
      });
    });
  });
});

test("daily home tiffin orders are added to the shared cart at the per-meal price", () => {
  const provider = tiffinProviders[0];
  const store = renderPlanSelector(provider);

  fireEvent.click(screen.getByRole("button", { name: "Order now" }));

  const [item] = store.getState().cart.items;
  expect(item.card.info.orderType).toBe("home-tiffin");
  expect(item.card.info.planType).toBe("daily");
  expect(item.card.info.selectedDays).toEqual(["Monday"]);
  expect(item.card.info.selectedMeals).toEqual(["Lunch"]);
  expect(item.card.info.price).toBe(provider.pricePerMeal * 100);
});

test("weekly tiffin plans allow custom days and calculate a proportional total", () => {
  const provider = tiffinProviders[0];
  const store = renderPlanSelector(provider);

  fireEvent.click(screen.getByRole("radio", { name: /Weekly plan/ }));
  fireEvent.click(screen.getByLabelText("Mon"));
  fireEvent.click(screen.getByRole("button", { name: "Subscribe now" }));

  const [item] = store.getState().cart.items;
  expect(item.card.info.selectedDays).toEqual([
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ]);
  expect(item.card.info.price).toBe(
    Math.round(provider.weeklySubscriptionPrice * 100 * (6 / 7)),
  );
});
