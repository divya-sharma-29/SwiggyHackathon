import { useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import FoodImage from "../components/FoodImage";
import LocationPicker from "../components/tiffin/LocationPicker";
import ProviderCard from "../components/tiffin/ProviderCard";
import ProviderMap from "../components/tiffin/ProviderMap";
import {
  homeTiffinCategories,
  tiffinAreas,
  tiffinProviders,
} from "../data/homeTiffinData";
import useHomeTiffinLocation from "../hooks/useHomeTiffinLocation";
import {
  getLocationAwareProviders,
  providerDeliveryStatusLabels,
} from "../utils/homeTiffinLocation";

export default function HomeTiffin() {
  const navigate = useNavigate();
  const { categoryId: routeCategoryId } = useParams();
  const {
    detectCurrentLocation,
    isLocating,
    location,
    locationError,
    locationSearch,
    setLocationSearch,
    submitLocationSearch,
    suggestions,
  } = useHomeTiffinLocation();
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState("all");
  const [maxDistance, setMaxDistance] = useState("10");
  const [deliveryFilter, setDeliveryFilter] = useState("all");
  const [diet, setDiet] = useState("all");
  const [mealTime, setMealTime] = useState("all");
  const [minimumRating, setMinimumRating] = useState("all");
  const [serviceArea, setServiceArea] = useState("all");
  const [comparedIds, setComparedIds] = useState([]);
  const [compareError, setCompareError] = useState("");

  const locationAwareProviders = useMemo(
    () => getLocationAwareProviders(tiffinProviders, location),
    [location],
  );
  const activeCategory = homeTiffinCategories.find(
    ({ id }) => id === routeCategoryId,
  );
  const categoryProviders = locationAwareProviders.filter(
    (provider) => !routeCategoryId || provider.categoryId === routeCategoryId,
  );
  const nearbyMapProviders = useMemo(
    () =>
      categoryProviders.filter(
        (provider) =>
          !location ||
          maxDistance === "all" ||
          provider.distanceKm <= Number(maxDistance),
      ),
    [categoryProviders, location, maxDistance],
  );
  const availableProviderCount = categoryProviders.filter(
    ({ deliveryStatus }) => deliveryStatus === "available",
  ).length;

  const visibleProviders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return locationAwareProviders.filter((provider) => {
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
        !routeCategoryId || provider.categoryId === routeCategoryId;
      const matchesBudget =
        budget === "all" || provider.pricePerMeal <= Number(budget);
      const matchesDistance =
        !location ||
        maxDistance === "all" ||
        provider.distanceKm <= Number(maxDistance);
      const matchesDelivery =
        deliveryFilter === "all" || provider.deliveryStatus === "available";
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
        matchesDistance &&
        matchesDelivery &&
        matchesDiet &&
        matchesMeal &&
        matchesRating &&
        matchesArea
      );
    });
  }, [
    budget,
    deliveryFilter,
    diet,
    location,
    locationAwareProviders,
    maxDistance,
    mealTime,
    minimumRating,
    query,
    routeCategoryId,
    serviceArea,
  ]);

  const comparedProviders = comparedIds
    .map((id) =>
      locationAwareProviders.find((provider) => provider.id === id),
    )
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
    setMaxDistance("10");
    setDeliveryFilter("all");
    setDiet("all");
    setMealTime("all");
    setMinimumRating("all");
    setServiceArea("all");
  };

  return (
    <main className="page-shell content-page tiffin-page">
      <header className="tiffin-hero">
        <div>
          <p className="tiffin-eyebrow">
            {activeCategory ? "Fresh home food, made nearby" : "Homemade meals in Bengaluru"}
          </p>
          <h1>{activeCategory ? activeCategory.name : "Home Corner"}</h1>
          <p>
            {activeCategory
              ? `Explore ${activeCategory.name.toLowerCase()} from Bengaluru home kitchens. Compare menus, delivery areas and meal plans.`
              : "Fresh, everyday meals from neighbourhood home kitchens. Explore menus, compare plans and choose the days that work for you."}
          </p>
          <LocationPicker
            isLocating={isLocating}
            location={location}
            locationError={locationError}
            locationSearch={locationSearch}
            onDetectLocation={detectCurrentLocation}
            onLocationSearchChange={setLocationSearch}
            onSubmitLocationSearch={submitLocationSearch}
            suggestions={suggestions}
          />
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

      {routeCategoryId && (
        <div className="tiffin-category-return">
          <Link to="/home-tiffin" className="tiffin-back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>All cuisines</span>
          </Link>
          <span>
            {categoryProviders.length} home kitchens for{" "}
            {activeCategory?.name || "this cuisine"}
          </span>
        </div>
      )}

      {!routeCategoryId && (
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
                className="tiffin-category-card"
                type="button"
                key={category.id}
                onClick={() =>
                  navigate(`/home-tiffin/cuisine/${category.id}`)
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
      )}

      <section className="tiffin-filters" aria-label="Filter home kitchens">
        <label>
          Distance
          <select
            value={maxDistance}
            disabled={!location}
            onChange={(event) => setMaxDistance(event.target.value)}
          >
            <option value="all">Any distance</option>
            <option value="1">Within 1 km</option>
            <option value="3">Within 3 km</option>
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
          </select>
        </label>
        <label>
          Delivery status
          <select
            value={deliveryFilter}
            disabled={!location}
            onChange={(event) => setDeliveryFilter(event.target.value)}
          >
            <option value="all">All nearby kitchens</option>
            <option value="available">Delivering to this location</option>
          </select>
        </label>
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
              {activeCategory ? `${activeCategory.name} home kitchens` : "Home food providers"}
            </h2>
          </div>
          <span className="tiffin-results-count">
            {visibleProviders.length} kitchens
            {location && ` · ${availableProviderCount} delivering`}
          </span>
        </div>

        {location && availableProviderCount === 0 && (
          <p className="tiffin-no-delivery-message" role="status">
            No providers can currently deliver to {location.label}. Nearby
            kitchens may be outside their listed service areas or closed.
            Choose another locality or try again during delivery hours.
          </p>
        )}

        {(!routeCategoryId || location) && (
          <section
            className="tiffin-map-section"
            aria-labelledby="tiffin-map-heading"
          >
            <div className="tiffin-section-heading">
              <div>
                <p className="tiffin-eyebrow">Explore nearby</p>
                <h3 id="tiffin-map-heading">Home kitchens on the map</h3>
              </div>
              <p>
                {location
                  ? `Showing providers within ${maxDistance === "all" ? "any distance" : `${maxDistance} km`} of ${location.label}.`
                  : "Set a delivery location to see nearby kitchens."}
              </p>
            </div>
            <ProviderMap location={location} providers={nearbyMapProviders} />
            {location && (
              <div className="tiffin-map-legend" aria-label="Map marker legend">
                <span className="available">Delivering</span>
                <span className="unavailable">Currently unavailable</span>
                <span className="outside-range">Outside delivery range</span>
              </div>
            )}
            <p className="tiffin-map-note">
              Kitchen markers show approximate neighbourhood locations.
              Delivery eligibility is checked separately using each
              provider&apos;s service area and radius.
            </p>
          </section>
        )}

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
                    <th scope="col">Distance</th>
                    <th scope="col">Delivery status</th>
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
                      <td>
                        {provider.distanceKm === null
                          ? "Set a location"
                          : `${provider.distanceKm.toFixed(1)} km`}
                      </td>
                      <td>
                        {providerDeliveryStatusLabels[provider.deliveryStatus]}
                      </td>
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
                isNearest={
                  provider.deliveryStatus === "available" &&
                  provider.id ===
                    visibleProviders.find(
                      ({ deliveryStatus }) => deliveryStatus === "available",
                    )?.id
                }
                location={location}
              />
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <p>No home kitchens match these filters.</p>
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                clearFilters();
                if (routeCategoryId) navigate("/home-tiffin");
              }}
            >
              Show all providers
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
