import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const mealPeriod = () => {
  const hour = new Date().getHours();
  if (hour < 11) return "Breakfast";
  if (hour < 17) return "Lunch";
  if (hour < 21) return "Snacks";
  return "Dinner";
};

export default function SmartRecommendations({ providers, location }) {
  const [budget, setBudget] = useState(150);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const period = mealPeriod();
  const visibleLimit = showAll ? 12 : budget >= 300 ? 9 : budget >= 200 ? 8 : 6;

  useEffect(() => {
    setShowAll(false);
  }, [budget]);

  const items = useMemo(
    () =>
      providers.flatMap((provider) =>
        provider.weeklyMenu.flatMap(({ meals }) =>
          Object.entries(meals)
            .filter(([, meal]) => meal.available)
            .map(([mealType, meal]) => ({
              dish: meal.dish,
              cuisine: provider.cuisine,
              provider: provider.name,
              providerId: provider.id,
              price: provider.pricePerMeal,
              latitude: provider.latitude,
              longitude: provider.longitude,
              meal_type: mealType,
              diet: provider.vegetarian ? "vegetarian" : "non-vegetarian",
            })),
        ),
      ),
    [providers],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    if (typeof fetch !== "function") {
      setError("Live recommendations are unavailable. Showing local affordable picks.");
      setRecommendations(
        items
          .filter((item) => item.price <= budget)
          .slice()
          .sort((first, second) => first.price - second.price)
          .map((item) => ({ ...item, reason: "Within your budget" })),
      );
      setLoading(false);
      return () => {
        active = false;
      };
    }
    fetch("http://127.0.0.1:8000/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_id: "anonymous",
        budget,
        meal_type: period,
        latitude: location?.latitude,
        longitude: location?.longitude,
        items,
      }),
    })
      .then((response) => {
        if (!response.ok) throw new Error("Recommendation service unavailable");
        return response.json();
      })
      .then((data) => {
        if (active) setRecommendations(data.recommendations || []);
      })
      .catch(() => {
        if (!active) return;
        setError("Live recommendations are unavailable. Showing local affordable picks.");
        setRecommendations(
          items
            .filter((item) => item.price <= budget)
            .slice()
            .sort((first, second) => first.price - second.price)
            .map((item) => ({ ...item, reason: "Within your budget" })),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [budget, items, location, period]);

  return (
    <section className="smart-recommendations" aria-labelledby="recommendations-heading">
      <div className="tiffin-section-heading">
        <div>
          <p className="tiffin-eyebrow">{period} suggestions</p>
          <h2 id="recommendations-heading">Recommended For You</h2>
        </div>
        <label className="smart-budget">
          Daily budget
          <select value={budget} onChange={(event) => setBudget(Number(event.target.value))}>
            <option value="100">₹100</option>
            <option value="150">₹150</option>
            <option value="200">₹200</option>
            <option value="300">₹300</option>
          </select>
        </label>
      </div>
      {loading && <p role="status">Finding meals for you...</p>}
      {error && <p className="smart-recommendation-error" role="status">{error}</p>}
      <div className="smart-recommendation-grid">
        {recommendations.slice(0, visibleLimit).map((item, index) => (
          <article className="smart-recommendation-card" key={`${item.providerId}-${item.dish}-${index}`}>
            <p className="smart-recommendation-cuisine">{item.cuisine}</p>
            <h3>{item.dish}</h3>
            <p>{item.provider}</p>
            <strong>₹{item.price}</strong>
            <small>{item.reason}</small>
            <Link className="secondary-button" to={`/home-tiffin/${item.providerId}`}>
              Pre-Order
            </Link>
          </article>
        ))}
      </div>
      {recommendations.length > (showAll ? 12 : budget >= 300 ? 9 : budget >= 200 ? 8 : 6) && (
        <button
          className="smart-recommendations-more"
          type="button"
          onClick={() => setShowAll((current) => !current)}
        >
          {showAll ? "Show fewer" : `More (${recommendations.length - visibleLimit})`}
        </button>
      )}
    </section>
  );
}
