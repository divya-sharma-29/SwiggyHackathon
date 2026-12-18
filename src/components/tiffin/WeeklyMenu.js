import { TIFFIN_MEALS } from "../../data/homeTiffinData";

export default function WeeklyMenu({ weeklyMenu, menuNotice }) {
  return (
    <section className="tiffin-weekly-menu" aria-labelledby="weekly-menu-title">
      <div className="tiffin-section-heading">
        <div>
          <p className="tiffin-eyebrow">Monday to Sunday</p>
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
                    <p>{meal.dish}</p>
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
  );
}
