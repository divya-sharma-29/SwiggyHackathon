import { MapPin, Search } from "lucide-react";

export default function LocationPicker({
  isLocating,
  location,
  locationError,
  locationSearch,
  onDetectLocation,
  onLocationSearchChange,
  onSubmitLocationSearch,
  suggestions,
}) {
  return (
    <section
      className="tiffin-location-picker"
      aria-label="Home Corner delivery location"
    >
      <div className="tiffin-current-location" aria-live="polite">
        <MapPin size={19} aria-hidden="true" />
        <div>
          <span>Delivering to</span>
          <strong>{location?.label || "Choose your Bengaluru area"}</strong>
        </div>
      </div>
      <form className="tiffin-location-form" onSubmit={onSubmitLocationSearch}>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          list="home-tiffin-location-options"
          aria-label="Search delivery locality"
          autoComplete="off"
          placeholder="Search a Bengaluru locality"
          value={locationSearch}
          onChange={(event) => onLocationSearchChange(event.target.value)}
        />
        <datalist id="home-tiffin-location-options">
          {suggestions.map(({ area }) => (
            <option value={area} key={area} />
          ))}
        </datalist>
        <button className="secondary-button" type="submit">
          Set location
        </button>
      </form>
      <button
        className="tiffin-detect-location"
        type="button"
        disabled={isLocating}
        onClick={onDetectLocation}
      >
        <MapPin size={16} aria-hidden="true" />
        {isLocating ? "Detecting location..." : "Detect my location"}
      </button>
      <p className="tiffin-location-privacy">
        Location is used only while this page is open; it is not continuously
        tracked or saved. OpenStreetMap receives tile requests for the map area
        shown.
      </p>
      {locationError && (
        <p className="tiffin-location-error" role="alert">
          {locationError}
        </p>
      )}
    </section>
  );
}
