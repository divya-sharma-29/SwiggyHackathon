import { act, fireEvent, renderHook, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Body from "../components/Body";
import useRestaurantSearch from "../hooks/useRestaurantSearch";
import useResMenu from "../hooks/useResMenu";

const originalFetch = global.fetch;
const originalScrollIntoView = Element.prototype.scrollIntoView;

afterEach(() => {
  if (originalScrollIntoView) {
    Element.prototype.scrollIntoView = originalScrollIntoView;
  } else {
    delete Element.prototype.scrollIntoView;
  }

  if (originalFetch) {
    global.fetch = originalFetch;
  } else {
    delete global.fetch;
  }
});

test("home page renders bundled restaurants without network requests", () => {
  global.fetch = jest.fn();

  render(
    <MemoryRouter>
      <Body />
    </MemoryRouter>,
  );

  expect(screen.getByText("Zaitoon")).toBeInTheDocument();
  expect(screen.getByText("Domino's Pizza")).toBeInTheDocument();
  expect(global.fetch).not.toHaveBeenCalled();
});

test("home page category selection filters restaurants and can be cleared", () => {
  render(
    <MemoryRouter>
      <Body />
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Burgers" }));

  expect(screen.getByText("The Burger Shop")).toBeInTheDocument();
  expect(screen.queryByText("Zaitoon")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Burgers" }));

  expect(screen.getByText("Zaitoon")).toBeInTheDocument();
});

test("dish categories filter restaurants by their menu items", () => {
  render(
    <MemoryRouter>
      <Body />
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Dosa" }));

  expect(screen.getByText("Madras Tiffin Company")).toBeInTheDocument();
  expect(screen.getByText("Dosa Express")).toBeInTheDocument();
  expect(screen.queryByText("Napoli Oven")).not.toBeInTheDocument();
});

test("category aliases include matching cuisine types", () => {
  render(
    <MemoryRouter>
      <Body />
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Cakes" }));

  expect(screen.getByText("Sweet Truth - Cake and Desserts")).toBeInTheDocument();
  expect(screen.getByText("ChocoCraft Patisserie")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Noodles" }));

  expect(screen.getByText("Dragon Wok Express")).toBeInTheDocument();
  expect(screen.getByText("Wok & Roll")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Pizzas" }));
  expect(screen.getByText("Domino's Pizza")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Paratha" }));
  expect(screen.getByText("Punjabi Tadka House")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Salad" }));
  expect(screen.getByText("The Good Bowl")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Shawarma" }));
  expect(screen.getByText("Zaitoon")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Rolls" }));
  expect(screen.getByText("The Burger Shop")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Khichdi" }));
  expect(screen.getByText("Punjabi Tadka House")).toBeInTheDocument();
});

test("selecting a category scrolls its restaurant results into view", () => {
  const scrollIntoView = jest.fn();
  Element.prototype.scrollIntoView = scrollIntoView;

  render(
    <MemoryRouter>
      <Body />
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Dosa" }));

  expect(
    screen.getByRole("heading", { name: "Dosa restaurants" }),
  ).toBeInTheDocument();
  expect(scrollIntoView).toHaveBeenCalledWith({
    behavior: "smooth",
    block: "start",
  });
});

test("restaurant search filters the bundled sample data", () => {
  const { result } = renderHook(() => useRestaurantSearch());

  act(() => {
    result.current.setSearchQuery("domino");
  });

  expect(result.current.searchResults.map((restaurant) => restaurant.name)).toEqual([
    "Domino's Pizza",
  ]);
});

test("restaurant menus and cart-ready dishes are available locally", () => {
  const menu = useResMenu("zaitoon");

  expect(menu.restaurant.name).toBe("Zaitoon");
  expect(menu.categories[0].itemCards[0].card.info.name).toBe(
    "Paneer Butter Masala",
  );
  expect(menu.categories[0].itemCards[0].card.info.imageId).toMatch(
    /^https:\/\/media-assets\.swiggy\.com\//,
  );
});
