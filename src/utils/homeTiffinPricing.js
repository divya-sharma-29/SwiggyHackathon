const clamp = (value, minimum, maximum) =>
  Math.min(maximum, Math.max(minimum, value));

export const getAffordableProviderPrices = (provider) => {
  const base = clamp(
    Math.round((provider.pricePerMeal || 95) * 0.62 / 5) * 5,
    65,
    105,
  );
  return {
    pricePerMeal: base,
    weeklySubscriptionPrice: Math.round(base * 6 * 0.88 / 5) * 5,
    monthlySubscriptionPrice: Math.round(base * 26 * 0.82 / 5) * 5,
  };
};

export const getMenuMealPrice = (provider, day, mealId, dish = "") => {
  const base = provider.pricePerMeal || 95;
  const normalizedDish = (dish || "").toLowerCase();
  let adjustment = 0;

  if (mealId === "breakfast") adjustment -= 8;
  if (mealId === "dinner") adjustment -= 2;

  if (
    /thali|special sunday|pulao|biriyani|biryani|paneer butter|shahi paneer/.test(
      normalizedDish,
    )
  ) adjustment += 18;
  if (/paneer|chicken|egg curry|fish|mutton/.test(normalizedDish)) adjustment += 12;
  if (/poha|upma|khichdi|idli|dosa|dal/.test(normalizedDish)) adjustment -= 5;
  if (/dal, rice|rajma|chole|kadhi|sabzi|bhaji/.test(normalizedDish)) adjustment += 5;

  return clamp(Math.round((base + adjustment) / 5) * 5, 55, 145);
};
