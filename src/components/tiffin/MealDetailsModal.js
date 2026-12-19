import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { inferTypicalInformation } from "../../services/mealInformationService";
import { findHomeTiffinMenuInformation } from "../../data/homeTiffinMenuLookup";

const normalizeKey = (value) =>
  (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const dishRecordKey = (providerId, day, meal, dish) =>
  normalizeKey([providerId, day, meal, dish].join("-"));

const resolveMealDetails = (provider, day, meal, dish) => {
  const details = provider?.mealDetails;
  if (!details) return null;
  const providerDishKey = dishRecordKey(provider.id, day, meal, dish);
  return (
    details[providerDishKey] ||
    details[day]?.[normalizeKey(meal)]?.[dish] ||
    null
  );
};

const unavailable = "Not available";

export default function MealDetailsModal({
  provider,
  day,
  meal,
  dish,
  onClose,
}) {
  const [status, setStatus] = useState("loading");
  const [details, setDetails] = useState(null);

  useEffect(() => {
    setStatus("loading");
    setDetails(null);
    const timer = window.setTimeout(() => {
      const providerDetails = resolveMealDetails(provider, day, meal, dish);
      const menuRecord = findHomeTiffinMenuInformation(
        provider.cuisine,
        day,
        meal,
        dish,
      );
      if (providerDetails || menuRecord) {
        const providerIngredients =
          Array.isArray(providerDetails?.ingredients) &&
          providerDetails.ingredients.length
            ? providerDetails.ingredients
            : null;
        const providerNutrition =
          providerDetails?.nutrition &&
          Object.keys(providerDetails.nutrition).length
            ? providerDetails.nutrition
            : null;
        setDetails({
          ...providerDetails,
          servingSize: providerDetails?.servingSize || menuRecord?.servingSize || null,
          ingredients: providerIngredients ||
            (menuRecord?.ingredients
              ? menuRecord.ingredients
                  .split(";")
                  .map((ingredient) => ingredient.trim())
                  .filter(Boolean)
              : []),
          nutrition: providerNutrition || (menuRecord ? {
            calories: menuRecord.energyKcal,
            protein: Number(menuRecord.protein),
            carbohydrates: Number(menuRecord.carbohydrates),
            fat: Number(menuRecord.fat),
            fibre: Number(menuRecord.fibre),
          } : {}),
          nutritionStatus:
            providerDetails?.nutritionStatus ||
            (menuRecord ? "estimated" : undefined),
          nutritionNote:
            providerDetails?.nutritionNote ||
            (menuRecord ? menuRecord.informationStatus : undefined),
          dietaryLabels:
            providerDetails?.dietaryLabels ||
            (menuRecord?.dietaryClassification
              ? [menuRecord.dietaryClassification]
              : []),
          allergens:
            providerDetails?.allergens ||
            (menuRecord?.potentialAllergens
              ? [menuRecord.potentialAllergens]
              : []),
          allergenStatus:
            providerDetails?.allergenStatus ||
            (menuRecord ? "typical" : "unavailable"),
        });
      } else {
        setDetails(providerDetails);
      }
      setStatus("ready");
    }, 120);

    return () => window.clearTimeout(timer);
  }, [provider, day, meal, dish]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.classList.add("tiffin-modal-open");
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("tiffin-modal-open");
    };
  }, [onClose]);

  const typical = inferTypicalInformation(dish);
  const providerNutrition =
    details?.nutrition && Object.keys(details.nutrition).length > 0
      ? details.nutrition
      : null;
  const nutrition = providerNutrition || typical.nutrition || {};
  const ingredients = Array.isArray(details?.ingredients)
    ? details.ingredients
    : [];
  const displayedIngredients = ingredients.length ? ingredients : typical.ingredients;
  const providerIngredients = ingredients.length > 0;
  const dietaryLabels =
    Array.isArray(details?.dietaryLabels) && details.dietaryLabels.length
      ? details.dietaryLabels
      : typical.category
        ? [typical.category]
        : [];
  const allergens = Array.isArray(details?.allergens)
    ? details.allergens
    : typical.allergens || [];
  const hasNutrition = Object.keys(nutrition).length > 0;
  const nutritionStatus =
    providerNutrition && details?.nutritionStatus === "provider"
      ? "Provider-provided"
      : providerNutrition && details?.nutritionStatus === "verified"
        ? "Verified"
        : providerNutrition && details?.nutritionStatus === "recipe calculated"
          ? "Recipe calculated"
          : providerNutrition && details?.nutritionStatus === "database matched"
            ? "Database matched"
            : hasNutrition
              ? "Estimated – standard serving"
              : null;
  const isVegetarian = dietaryLabels.some((label) =>
    /vegetarian/i.test(label),
  );
  const isNonVegetarian = dietaryLabels.some((label) =>
    /non-vegetarian/i.test(label),
  );

  return (
    <div className="tiffin-meal-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="tiffin-meal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="meal-details-title"
      >
        <button className="tiffin-meal-modal-close" type="button" onClick={onClose} aria-label="Close meal details">
          <X size={20} />
        </button>
        {status === "loading" ? (
          <div className="tiffin-meal-loading" role="status">Loading meal details...</div>
        ) : (
          <>
            <div className="tiffin-meal-modal-content">
              <header className="tiffin-meal-modal-header">
                <p className="tiffin-meal-meta">{provider.name} · {day} · {meal}</p>
                <div className="tiffin-meal-title-row">
                  <h2 id="meal-details-title">{dish}</h2>
                  {(isVegetarian || isNonVegetarian) && (
                    <span className={`tiffin-food-badge ${isVegetarian ? "vegetarian" : "non-vegetarian"}`}>
                      {isVegetarian ? "Vegetarian" : "Non-vegetarian"}
                    </span>
                  )}
                </div>
                <p className="tiffin-serving-size">
                  <strong>Serving size</strong>
                  <span>{details?.servingSize || typical.servingSize || unavailable}</span>
                </p>
              </header>

              <section className="tiffin-meal-info-section">
                <h3>Ingredients</h3>
                {displayedIngredients.length ? (
                  <>
                  <ul className="tiffin-ingredient-list">
                    {displayedIngredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}
                  </ul>
                    <p className="tiffin-field-source">
                      {providerIngredients ? "Source: Provider provided" : "Source: Typical recipe"}
                    </p>
                  </>
                ) : null}
              </section>

              <section className="tiffin-meal-info-section">
                <div className="tiffin-section-title-row">
                  <h3>Nutritional Information</h3>
                  {nutritionStatus && <span className={`tiffin-data-status ${nutritionStatus.toLowerCase()}`}>{nutritionStatus}</span>}
                </div>
                {!hasNutrition ? (
                  <p className="tiffin-data-unavailable">Nutritional information is currently unavailable.</p>
                ) : (
                  <>
                    {details?.nutritionNote && <p className="tiffin-nutrition-note">{details.nutritionNote}</p>}
                    <p className="tiffin-field-source">
                      Source: {providerNutrition ? nutritionStatus : "Estimated – standard serving"}
                    </p>
                    <dl className="tiffin-nutrition-grid">
                      <div><dt>Calories</dt><dd>{nutrition.calories != null ? `${nutrition.calories} kcal` : unavailable}</dd></div>
                      <div><dt>Protein</dt><dd>{nutrition.protein != null ? `${nutrition.protein} g` : unavailable}</dd></div>
                      <div><dt>Carbohydrates</dt><dd>{nutrition.carbohydrates != null ? `${nutrition.carbohydrates} g` : unavailable}</dd></div>
                      <div><dt>Fat</dt><dd>{nutrition.fat != null ? `${nutrition.fat} g` : unavailable}</dd></div>
                      <div><dt>Dietary fibre</dt><dd>{nutrition.fibre != null ? `${nutrition.fibre} g` : unavailable}</dd></div>
                      <div><dt>Sodium</dt><dd>{nutrition.sodium != null ? `${nutrition.sodium} mg` : unavailable}</dd></div>
                    </dl>
                  </>
                )}
              </section>

              <section className="tiffin-meal-info-section">
                <h3>Dietary Information</h3>
                {dietaryLabels.length > 0 ? (
                  <div className="tiffin-dietary-labels">
                    {dietaryLabels.map((label) => <span key={label}>{label}</span>)}
                  </div>
                ) : (
                  <p className="tiffin-data-unavailable">Dietary classification is unavailable.</p>
                )}
                <div className="tiffin-allergen-status">
                  <strong>Allergen status</strong>
                  {details?.allergenStatus === "provided" && allergens.length
                    ? <p>{allergens.join(", ")}</p>
                    : allergens.length
                      ? <p>Potential typical allergens: {allergens.join(", ")}</p>
                      : <p>No common allergens identified for this typical recipe. Confirm with the provider.</p>}
                </div>
              </section>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
