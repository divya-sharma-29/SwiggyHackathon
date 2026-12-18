import { restaurantFilters } from "../utils/filterRestaurants";

function FilterRes({ activeFilters, onToggle }) {
  return (
    <div className="filter-row" aria-label="Restaurant filters">
      {restaurantFilters.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={`filter-chip${activeFilters.includes(filter.id) ? " selected" : ""}`}
          aria-pressed={activeFilters.includes(filter.id)}
          onClick={() => onToggle(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export default FilterRes;
