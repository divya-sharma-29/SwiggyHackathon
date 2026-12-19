import { useState } from "react";
import { TIFFIN_MEALS } from "../../data/homeTiffinData";
import MealDetailsModal from "./MealDetailsModal";
import { getMenuMealPrice } from "../../utils/homeTiffinPricing";

export default function WeeklyMenu({ provider, weeklyMenu, menuNotice }) {
  const [selectedMeal, setSelectedMeal] = useState(null);

  const dishNames = (dish) =>
    dish
      .split(/\s+or\s+/i)
      .map((name) => name.trim())
      .filter(Boolean);

  return (
    <>
      <section className="tiffin-weekly-menu" aria-labelledby="weekly-menu-title">
        <div className="tiffin-section-heading">
          <div>
            <p className="tiffin-eyebrow">Monday to Sunday · Know Your Meal</p>
            <h2 id="weekly-menu-title">This week's menu</h2>
          </div>
          <p>{menuNotice}</p>
        </div>
        <div className="tiffin-week-grid">
          {weeklyMenu.map(({ day, meals }) => (
            <article className="tiffin-day-card" key={day}>
              <h3>{day}</h3>
              {TIFFIN_MEALS.map(({ id, label }) => {
                const meal = meals[id];
                return (
                  <div className="tiffin-day-meal" key={id}>
                    <h4>{label}</h4>
                    {meal.available ? (
                      <div className="tiffin-dish-options">
                        {dishNames(meal.dish).map((dish, index) => (
                          <span className="tiffin-dish-option" key={`${dish}-${index}`}>
                            {index > 0 && <span className="tiffin-dish-or">or</span>}
                            <button
                              type="button"
                              onClick={() => setSelectedMeal({ day, meal: label, dish })}
                            >
                              {dish}
                              <small className="tiffin-dish-price">
                                ₹{getMenuMealPrice(provider, day, id, dish)}
                              </small>
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="tiffin-unavailable">Not offered</p>
                    )}
                  </div>
                );
              })}
            </article>
          ))}
        </div>
      </section>
      {selectedMeal && (
        <MealDetailsModal
          provider={provider}
          day={selectedMeal.day}
          meal={selectedMeal.meal}
          dish={selectedMeal.dish}
          onClose={() => setSelectedMeal(null)}
        />
      )}
    </>
  );
}
