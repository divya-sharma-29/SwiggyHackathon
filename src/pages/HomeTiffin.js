import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import FoodImage from "../components/FoodImage";
import ProviderCard from "../components/tiffin/ProviderCard";
import {
  homeTiffinCategories,
  tiffinAreas,
  tiffinProviders,
} from "../data/homeTiffinData";

export default function HomeTiffin() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [budget, setBudget] = useState("all");
  const [diet, setDiet] = useState("all");
  const [mealTime, setMealTime] = useState("all");
  const [minimumRating, setMinimumRating] = useState("all");
  const [serviceArea, setServiceArea] = useState("all");
  const [comparedIds, setComparedIds] = useState([]);
  const [compareError, setCompareError] = useState("");

  const visibleProviders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tiffinProviders.filter((provider) => {
      const category = homeTiffinCategories.find(
        ({ id }) => id === provider.categoryId,
      );
      const menuText = provider.weeklyMenu
        .flatMap(({ meals }) => Object.values(meals))
        .map(({ dish }) => dish)
        .join(" ");
      const searchableText = [
        provider.name,
        provider.cuisine,
        provider.introduction,
        provider.area,
        category?.name,
        menuText,
      ]
        .join(" ")
        .toLowerCase();
      const matchesQuery =
        !normalizedQuery || searchableText.includes(normalizedQuery);
      const matchesCategory =
        !selectedCategory || provider.categoryId === selectedCategory;
      const matchesBudget =
        budget === "all" || provider.pricePerMeal <= Number(budget);
      const matchesDiet =
        diet === "all" ||
        (diet === "vegetarian" && provider.vegetarian) ||
        (diet === "jain" && provider.jainFriendly);
      const matchesMeal =
        mealTime === "all" || provider.mealsAvailable.includes(mealTime);
      const matchesRating =
        minimumRating === "all" ||
        provider.rating >= Number(minimumRating);
      const matchesArea =
        serviceArea === "all" ||
        provider.serviceableAreas.includes(serviceArea);

      return (
        matchesQuery &&
        matchesCategory &&
        matchesBudget &&
        matchesDiet &&
        matchesMeal &&
        matchesRating &&
        matchesArea
      );
    });
  }, [
    budget,
    diet,
    mealTime,
    minimumRating,
    query,
    selectedCategory,
    serviceArea,
  ]);

  const comparedProviders = comparedIds
    .map((id) => tiffinProviders.find((provider) => provider.id === id))
    .filter(Boolean);

  const toggleComparison = (providerId) => {
    setComparedIds((current) => {
      if (current.includes(providerId)) {
        setCompareError("");
        return current.filter((id) => id !== providerId);
      }
      if (current.length >= 3) {
        setCompareError("Compare up to three home kitchens at a time.");
        return current;
      }
      setCompareError("");
      return [...current, providerId];
    });
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedCategory("");
    setBudget("all");
    setDiet("all");
    setMealTime("all");
    setMinimumRating("all");
    setServiceArea("all");
  };

  return (
    <main className="page-shell content-page tiffin-page">
      <header className="tiffin-hero">
        <div>
          <p className="tiffin-eyebrow">Homemade meals in Bengaluru</p>
          <h1>Home Tiffin</h1>
          <p>
            Fresh, everyday meals from neighbourhood home kitchens. Explore
            menus, compare plans and choose the days that work for you.
          </p>
        </div>
        <div className="tiffin-search-field search-field">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search kitchens, cuisines or dishes"
            aria-label="Search home kitchens, cuisines or dishes"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </header>

      <section
        className="tiffin-category-section"
        aria-labelledby="tiffin-category-heading"
      >
        <div className="tiffin-section-heading">
          <div>
            <p className="tiffin-eyebrow">Food made for every day</p>
            <h2 id="tiffin-category-heading">Explore by cuisine</h2>
          </div>
          <p>Choose a cuisine to see matching home kitchens.</p>
        </div>
        <div className="tiffin-category-grid">
          {homeTiffinCategories.map((category) => (
            <button
              className={`tiffin-category-card${selectedCategory === category.id ? " selected" : ""}`}
              type="button"
              key={category.id}
              aria-pressed={selectedCategory === category.id}
              onClick={() =>
                setSelectedCategory((current) =>
                  current === category.id ? "" : category.id,
                )
              }
            >
              <FoodImage
                src={category.image}
                alt=""
                className="tiffin-category-image"
              />
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="tiffin-filters" aria-label="Filter home kitchens">
        <label>
          Meal budget
          <select value={budget} onChange={(event) => setBudget(event.target.value)}>
            <option value="all">Any price</option>
            <option value="130">Up to ₹130 per meal</option>
            <option value="150">Up to ₹150 per meal</option>
            <option value="175">Up to ₹175 per meal</option>
          </select>
        </label>
        <label>
          Dietary preference
          <select value={diet} onChange={(event) => setDiet(event.target.value)}>
            <option value="all">All options</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="jain">Jain-friendly</option>
          </select>
        </label>
        <label>
          Meal time
          <select
            value={mealTime}
            onChange={(event) => setMealTime(event.target.value)}
          >
            <option value="all">Any meal</option>
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
          </select>
        </label>
        <label>
          Rating
          <select
            value={minimumRating}
            onChange={(event) => setMinimumRating(event.target.value)}
          >
            <option value="all">Any rating</option>
            <option value="4.5">4.5 and above</option>
            <option value="4.7">4.7 and above</option>
          </select>
        </label>
        <label>
          Delivery area
          <select
            value={serviceArea}
            onChange={(event) => setServiceArea(event.target.value)}
          >
            <option value="all">All Bengaluru</option>
            {tiffinAreas.map((area) => (
              <option value={area} key={area}>
                {area}
              </option>
            ))}
          </select>
        </label>
        <button className="text-button" type="button" onClick={clearFilters}>
          Clear filters
        </button>
      </section>

      <section className="tiffin-provider-section" aria-labelledby="providers-heading">
        <div className="tiffin-section-heading">
          <div>
            <p className="tiffin-eyebrow">Local kitchens, fresh every day</p>
            <h2 id="providers-heading">
              {selectedCategory
                ? homeTiffinCategories.find(({ id }) => id === selectedCategory)
                    ?.name
                : "Home food providers"}
            </h2>
          </div>
          <span className="tiffin-results-count">
            {visibleProviders.length} kitchens
          </span>
        </div>

        {compareError && (
          <p className="tiffin-compare-error" role="status">
            {compareError}
          </p>
        )}

        {comparedProviders.length > 0 && (
          <section
            className="tiffin-comparison"
            aria-labelledby="comparison-heading"
          >
            <div className="tiffin-section-heading">
              <div>
                <p className="tiffin-eyebrow">Side by side</p>
                <h3 id="comparison-heading">Compare home kitchens</h3>
              </div>
              <button
                className="text-button"
                type="button"
                onClick={() => setComparedIds([])}
              >
                Clear comparison
              </button>
            </div>
            <div className="tiffin-comparison-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Provider</th>
                    <th scope="col">Cuisine</th>
                    <th scope="col">Rating</th>
                    <th scope="col">Per meal</th>
                    <th scope="col">Weekly plan</th>
                    <th scope="col">Monthly plan</th>
                    <th scope="col">Delivery area</th>
                    <th scope="col">Weekly variety</th>
                  </tr>
                </thead>
                <tbody>
                  {comparedProviders.map((provider) => (
                    <tr key={provider.id}>
                      <th scope="row">{provider.name}</th>
                      <td>{provider.cuisine}</td>
                      <td>{provider.rating.toFixed(1)} / 5</td>
                      <td>₹{provider.pricePerMeal}</td>
                      <td>₹{provider.weeklySubscriptionPrice}</td>
                      <td>₹{provider.monthlySubscriptionPrice}</td>
                      <td>{provider.serviceableAreas.join(", ")}</td>
                      <td>
                        {new Set(
                          provider.weeklyMenu.flatMap(({ meals }) =>
                            Object.values(meals)
                              .filter(({ available }) => available)
                              .map(({ dish }) => dish),
                          ),
                        ).size}{" "}
                        meal combinations
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {visibleProviders.length ? (
          <div className="tiffin-provider-grid">
            {visibleProviders.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                compared={comparedIds.includes(provider.id)}
                compareDisabled={comparedIds.length >= 3}
                onCompare={toggleComparison}
              />
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <p>No home kitchens match these filters.</p>
            <button className="secondary-button" type="button" onClick={clearFilters}>
              Show all providers
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
