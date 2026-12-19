import { useState } from "react";
import { ArrowLeft, ArrowRight, Crosshair, MapPin, Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import swiggyLogo from "../images/logo.svg";

const moods = [
  ["Comfy Cafes", "photo-1495474472287-4d71bcdd2085"],
  ["Nightlife", "photo-1514933651103-005eec06c04b"],
  ["Buffet Dining", "photo-1414235077428-338989a2e8c0"],
  ["South Indian", "photo-1639024471283-03518883512d"],
  ["Rooftop Places", "photo-1517248135467-4c7edcad34c4"],
  ["Quick Grabs", "photo-1568901346375-23c9450c58cd"],
  ["Dine Nearby", "photo-1477959858617-67f85cf4f1df"],
  ["Asian Flavours", "photo-1559314809-0d155014e29e"],
  ["Romantic Dining", "photo-1559339352-11d035aa65de"],
  ["Healthy Eats", "photo-1547592180-85f173990554"],
  ["Pet Friendly", "photo-1552053831-71594a27632d"],
];

const restaurants = [
  {
    name: "The Flying Dutchman",
    cuisine: "European • Continental",
    area: "Indiranagar, Bengaluru",
    price: "₹1,400 for two",
    rating: "4.7",
    image: "photo-1517248135467-4c7edcad34c4",
  },
  {
    name: "Ishaat",
    cuisine: "North Indian",
    area: "Church Street, Bengaluru",
    price: "₹1,800 for two",
    rating: "4.8",
    image: "photo-1514933651103-005eec06c04b",
  },
  {
    name: "The Coastal Table",
    cuisine: "Seafood • Coastal",
    area: "Koramangala, Bengaluru",
    price: "₹1,100 for two",
    rating: "4.6",
    image: "photo-1559339352-11d035aa65de",
  },
];

const imageUrl = (photo, width = 700) =>
  `https://images.unsplash.com/${photo.replace("?", "")}?auto=format&fit=crop&w=${width}&q=82`;

function Dineout() {
  const [locationOpen, setLocationOpen] = useState(false);
  const [location, setLocation] = useState("Setup your precise location");
  const [customLocation, setCustomLocation] = useState("");
  const [locationStatus, setLocationStatus] = useState("");

  const useLiveLocation = () => {
    setLocationStatus("Detecting your live location...");
    if (!navigator.geolocation) {
      setLocationStatus("Live location is not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
        setLocationStatus("Live location selected");
        setLocationOpen(false);
      },
      () => setLocationStatus("Unable to access your location. Enter another location instead."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const applyCustomLocation = (event) => {
    event.preventDefault();
    if (!customLocation.trim()) return;
    setLocation(customLocation.trim());
    setLocationStatus("");
    setLocationOpen(false);
  };

  return (
    <main className="dineout-page">
      <section className="dineout-topbar" aria-label="Dineout search">
        <div className="dineout-topbar-inner">
          <Link className="dineout-brand" to="/" aria-label="Swiggy home">
            <span><img src={swiggyLogo} alt="" /></span>
            <strong>Swiggy</strong>
          </Link>
          <button className="dineout-location" type="button" onClick={() => setLocationOpen(true)}>
            <MapPin size={18} />
            <span>{location}</span>
            <span aria-hidden="true">⌄</span>
          </button>
          <label className="dineout-search">
            <input placeholder="Search for restaurant and food" />
            <Search size={19} />
          </label>
          <button className="dineout-profile" type="button" aria-label="Account">●</button>
        </div>
      </section>
      {locationOpen && (
        <div className="location-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setLocationOpen(false);
        }}>
          <section className="location-modal" role="dialog" aria-modal="true" aria-labelledby="location-title">
            <div className="location-modal-heading">
              <h2 id="location-title">Select delivery location</h2>
              <button type="button" aria-label="Close location picker" onClick={() => setLocationOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <button className="live-location-option" type="button" onClick={useLiveLocation}>
              <Crosshair size={20} />
              <span>
                <strong>Use my live location</strong>
                <small>Allow location access</small>
              </span>
            </button>
            {locationStatus && <p className="location-status">{locationStatus}</p>}
            <div className="location-divider"><span>or enter another location</span></div>
            <form className="custom-location-form" onSubmit={applyCustomLocation}>
              <MapPin size={18} />
              <input
                value={customLocation}
                onChange={(event) => setCustomLocation(event.target.value)}
                placeholder="Search for area, street name..."
                aria-label="Enter another location"
              />
              <button type="submit">Apply</button>
            </form>
          </section>
        </div>
      )}

      <div className="dineout-shell">
        <section className="dineout-banner">
          <div>
            <p className="dineout-banner-label">⌑ Dineout</p>
            <h1>Explore Top Dining Out<br />Restaurants in Bangalore</h1>
          </div>
        </section>

        <section className="dineout-section">
          <div className="dineout-section-heading">
            <h2>What's your mood today?</h2>
            <div>
              <button type="button" aria-label="Previous moods"><ArrowLeft size={18} /></button>
              <button type="button" aria-label="Next moods"><ArrowRight size={18} /></button>
            </div>
          </div>
          <div className="dineout-moods">
            {moods.map(([name, photo]) => (
              <button className="dineout-mood" type="button" key={name}>
                <span className="dineout-mood-image">
                  <img src={imageUrl(photo, 240)} alt="" />
                </span>
                <strong>{name}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="dineout-section">
          <div className="dineout-section-heading">
            <h2>Recommended options</h2>
            <div>
              <button type="button" aria-label="Previous restaurants"><ArrowLeft size={18} /></button>
              <button type="button" aria-label="Next restaurants"><ArrowRight size={18} /></button>
            </div>
          </div>
          <div className="dineout-restaurants">
            {restaurants.map((restaurant) => (
              <article className="dineout-restaurant" key={restaurant.name}>
                <div
                  className="dineout-restaurant-image"
                  style={{ backgroundImage: `url(${imageUrl(restaurant.image)})` }}
                >
                  <span>★ {restaurant.rating}</span>
                </div>
                <h3>{restaurant.name}</h3>
                <div className="dineout-restaurant-meta">
                  <span>{restaurant.cuisine}</span>
                  <b>{restaurant.price}</b>
                </div>
                <p>{restaurant.area}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default Dineout;
