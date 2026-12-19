import { fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import HomeTiffin from "../pages/HomeTiffin";
import PlanSelector from "../components/tiffin/PlanSelector";
import {
  homeTiffinCategories,
  tiffinProviders,
} from "../data/homeTiffinData";
import cartReducer from "../store/cartSlice";
import { getMenuMealPrice } from "../utils/homeTiffinPricing";

jest.mock("../components/tiffin/ProviderMap", () => () => null);

const CurrentPath = () => {
  const { pathname } = useLocation();
  return <output aria-label="Current path">{pathname}</output>;
};

const renderPlanSelector = (provider, canOrder) => {
  const store = configureStore({
    reducer: { cart: cartReducer },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <PlanSelector provider={provider} canOrder={canOrder} />
      </MemoryRouter>
    </Provider>,
  );

  return store;
};

test("Home Corner data includes distinct images and weekly menus across 18 cuisines and 36 providers", () => {
  expect(homeTiffinCategories).toHaveLength(18);
  expect(tiffinProviders).toHaveLength(36);
  expect(
    new Set(homeTiffinCategories.map(({ image }) => image)).size,
  ).toBe(homeTiffinCategories.length);
  expect(new Set(tiffinProviders.map(({ image }) => image)).size).toBe(
    tiffinProviders.length,
  );
  homeTiffinCategories.forEach(({ id }) => {
    expect(tiffinProviders.some(({ categoryId }) => categoryId === id)).toBe(
      true,
    );
  });
  expect(tiffinProviders.every(({ city }) => city === "Bengaluru")).toBe(true);
  expect(tiffinProviders.some(({ vegetarian }) => vegetarian)).toBe(true);
  expect(tiffinProviders.some(({ vegetarian }) => !vegetarian)).toBe(true);

  tiffinProviders.forEach((provider) => {
    expect(Number.isFinite(provider.latitude)).toBe(true);
    expect(Number.isFinite(provider.longitude)).toBe(true);
    expect(provider.deliveryRadiusKm).toBeGreaterThan(0);
    expect(provider.estimatedDeliveryMinutes).toBeGreaterThan(0);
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

test("choosing a cuisine opens its dedicated provider results page", () => {
  render(
    <MemoryRouter initialEntries={["/home-tiffin"]}>
      <Routes>
        <Route path="/home-tiffin" element={<HomeTiffin />} />
        <Route
          path="/home-tiffin/cuisine/:categoryId"
          element={<HomeTiffin />}
        />
      </Routes>
      <CurrentPath />
    </MemoryRouter>,
  );

  fireEvent.change(screen.getByLabelText("Search delivery locality"), {
    target: { value: "Yelahanka" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Set location" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Coastal Karnataka Meals" }),
  );

  expect(screen.getByLabelText("Current path")).toHaveTextContent(
    "/home-tiffin/cuisine/coastal-karnataka",
  );
  expect(
    screen.getByText("Yelahanka, Bengaluru", { selector: "strong" }),
  ).toBeInTheDocument();
  expect(
    screen.getByText("2 home kitchens for Coastal Karnataka Meals"),
  ).toBeInTheDocument();
  expect(screen.getByText("Udupi Amma's Kitchen")).toBeInTheDocument();
  expect(screen.getByText("Karavali Mane")).toBeInTheDocument();
});

test("daily Home Corner orders are added to the shared cart at the per-meal price", () => {
  const provider = tiffinProviders[0];
  const store = renderPlanSelector(provider);

  fireEvent.change(screen.getByLabelText("Delivery address"), {
    target: { value: "12, MG Road, Bengaluru" },
  });
  fireEvent.change(screen.getByLabelText("10-digit mobile number"), {
    target: { value: "9876543210" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Order now" }));

  const [item] = store.getState().cart.items;
  expect(item.card.info.orderType).toBe("home-tiffin");
  expect(item.card.info.planType).toBe("daily");
  expect(item.card.info.selectedDays).toEqual(["Monday"]);
  expect(item.card.info.selectedMeals).toEqual(["Lunch"]);
  const mondayLunch =
    provider.weeklyMenu.find(({ day }) => day === "Monday")?.meals.lunch?.dish;
  expect(item.card.info.price).toBe(
    getMenuMealPrice(provider, "Monday", "lunch", mondayLunch) * 100,
  );
});

test("weekly tiffin plans allow custom days and calculate a proportional total", () => {
  const provider = tiffinProviders[0];
  const store = renderPlanSelector(provider);

  fireEvent.click(screen.getByRole("radio", { name: /Weekly plan/ }));
  fireEvent.click(screen.getByLabelText("Mon"));
  fireEvent.change(screen.getByLabelText("Delivery address"), {
    target: { value: "12, MG Road, Bengaluru" },
  });
  fireEvent.change(screen.getByLabelText("10-digit mobile number"), {
    target: { value: "9876543210" },
  });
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

test("manual location selection activates distance filtering for nearby providers", () => {
  render(
    <MemoryRouter>
      <HomeTiffin />
    </MemoryRouter>,
  );

  fireEvent.change(screen.getByLabelText("Search delivery locality"), {
    target: { value: "Koramangala" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Set location" }));

  expect(
    screen.getByText("Koramangala, Bengaluru", { selector: "strong" }),
  ).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Distance"), {
    target: { value: "1" },
  });

  expect(screen.getByText(/2 kitchens/)).toBeInTheDocument();
  expect(screen.getByText("Maa Ki Rasoi")).toBeInTheDocument();
  expect(screen.getByText("Mishti Home Food")).toBeInTheDocument();
});

test("provider plans cannot be added to cart when delivery is not eligible", () => {
  const store = renderPlanSelector(tiffinProviders[0], false);
  const orderButton = screen.getByRole("button", { name: "Order now" });

  expect(orderButton).toBeDisabled();
  fireEvent.click(orderButton);
  expect(store.getState().cart.items).toHaveLength(0);
});
