import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const createPopup = (provider) => {
  const popup = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = provider.name;
  popup.append(title);

  const details = [
    provider.cuisine,
    `${provider.distanceKm.toFixed(1)} km away`,
    `₹${provider.pricePerMeal} per meal`,
    provider.deliveryStatus === "available"
      ? "Delivering to this location"
      : provider.deliveryStatus === "unavailable"
        ? "Currently unavailable"
        : "Outside delivery range",
  ];

  details.forEach((detail) => {
    const line = document.createElement("div");
    line.textContent = detail;
    popup.append(line);
  });

  return popup;
};

const createMarkerIcon = (status, groupIndex, groupSize) => {
  const radius = groupSize > 1 ? 28 : 0;
  const angle = -Math.PI / 2 + (2 * Math.PI * groupIndex) / groupSize;
  const offsetX = radius * Math.cos(angle);
  const offsetY = radius * Math.sin(angle);

  return L.divIcon({
    className: `tiffin-map-marker tiffin-map-marker-${status}`,
    html: "<span></span>",
    iconSize: [22, 22],
    iconAnchor: [11 - offsetX, 11 - offsetY],
  });
};

export default function ProviderMap({ location, providers }) {
  const mapElement = useRef(null);

  useEffect(() => {
    if (!location || !mapElement.current) return undefined;

    const userPoint = [location.latitude, location.longitude];
    const map = L.map(mapElement.current, {
      scrollWheelZoom: false,
    }).setView(userPoint, 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      maxZoom: 19,
    }).addTo(map);

    const userIcon = L.divIcon({
      className: "tiffin-map-user-marker",
      html: "<span>You</span>",
      iconSize: [42, 30],
      iconAnchor: [21, 15],
    });
    const bounds = [userPoint];

    L.marker(userPoint, { icon: userIcon })
      .addTo(map)
      .bindPopup(location.label);

    const providersByArea = providers.reduce((groups, provider) => {
      const group = groups.get(provider.area) || [];
      group.push(provider);
      groups.set(provider.area, group);
      return groups;
    }, new Map());

    providers.forEach((provider) => {
      if (!Number.isFinite(provider.distanceKm)) return;
      const point = [provider.latitude, provider.longitude];
      bounds.push(point);
      const group = providersByArea.get(provider.area);
      const groupIndex = group.findIndex(({ id }) => id === provider.id);
      L.marker(point, {
        icon: createMarkerIcon(
          provider.deliveryStatus,
          groupIndex,
          group.length,
        ),
        title: provider.name,
      })
        .addTo(map)
        .bindPopup(createPopup(provider));
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
    }

    return () => map.remove();
  }, [location, providers]);

  if (!location) {
    return (
      <div className="tiffin-map-placeholder" role="status">
        Choose or detect a delivery location to see nearby home kitchens on the
        map.
      </div>
    );
  }

  return (
    <div
      className="tiffin-provider-map"
      ref={mapElement}
      role="application"
      aria-label="Map of Home Corner kitchens and selected delivery location"
    />
  );
}
