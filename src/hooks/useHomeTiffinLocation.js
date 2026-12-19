import { useMemo, useState } from "react";
import {
  findNearestTiffinArea,
} from "../utils/homeTiffinLocation";
import { homeTiffinLocations } from "../data/homeTiffinData";

const isBengaluruCoordinate = ({ latitude, longitude }) =>
  latitude >= 12.7 &&
  latitude <= 13.2 &&
  longitude >= 77.4 &&
  longitude <= 77.9;

const getLocationErrorMessage = (error) => {
  if (error.code === 1) {
    return "Location permission was denied. Choose a Bengaluru area manually instead.";
  }
  if (error.code === 2) {
    return "Your location is unavailable right now. Choose a Bengaluru area manually instead.";
  }
  if (error.code === 3) {
    return "Location detection timed out. Try again or choose a Bengaluru area manually.";
  }
  return "Could not detect your location. Choose a Bengaluru area manually instead.";
};

export default function useHomeTiffinLocation() {
  const [locationSearch, setLocationSearch] = useState("");
  const [location, setLocation] = useState(() => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(
        window.sessionStorage.getItem("home-tiffin-location") || "null",
      );
    } catch {
      return null;
    }
  });
  const [locationError, setLocationError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const suggestions = useMemo(() => {
    const query = locationSearch.trim().toLocaleLowerCase();
    return homeTiffinLocations
      .filter(
        ({ area }) =>
          !query || area.toLocaleLowerCase().includes(query),
      )
      .slice(0, 8);
  }, [locationSearch]);

  const submitLocationSearch = (event) => {
    event.preventDefault();
    const areaName = locationSearch
      .split(",")[0]
      .trim()
      .toLocaleLowerCase();
    const selectedArea = homeTiffinLocations.find(
      ({ area }) => area.toLocaleLowerCase() === areaName,
    );

    if (!selectedArea) {
      setLocationError(
        "Choose a supported Bengaluru locality from the location suggestions.",
      );
      return;
    }

    setLocation({
      ...selectedArea,
      source: "manual",
      label: `${selectedArea.area}, ${selectedArea.city}`,
    });
    window.sessionStorage.setItem(
      "home-tiffin-location",
      JSON.stringify({
        ...selectedArea,
        source: "manual",
        label: `${selectedArea.area}, ${selectedArea.city}`,
      }),
    );
    setLocationSearch(selectedArea.area);
    setLocationError("");
  };

  const detectCurrentLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError(
        "This browser does not support location detection. Choose a Bengaluru area manually.",
      );
      return;
    }

    setIsLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const coordinate = {
          latitude: coords.latitude,
          longitude: coords.longitude,
        };
        const isBengaluru = isBengaluruCoordinate(coordinate);
        const nearestArea = findNearestTiffinArea(coordinate);
        const area =
          isBengaluru && nearestArea.distanceKm <= 6
            ? nearestArea.area
            : null;

        setLocation({
          ...coordinate,
          area,
          city: isBengaluru ? "Bengaluru" : "Outside Bengaluru",
          source: "gps",
          label: area
            ? `${area}, Bengaluru`
            : isBengaluru
              ? "GPS location, Bengaluru"
              : "Outside Bengaluru service area",
        });
        if (isBengaluru && area) {
          window.sessionStorage.setItem(
              "home-tiffin-location",
              JSON.stringify({
                ...coordinate,
                area,
                city: "Bengaluru",
                source: "gps",
                label: `${area}, Bengaluru`,
              }),
          );
        }
        setLocationSearch(area || "");
        setIsLocating(false);

        if (!isBengaluru) {
          setLocationError(
            "Home Corner is currently available only in Bengaluru. You can still choose a supported Bengaluru area manually.",
          );
        } else if (!area) {
          setLocationError(
            "We could not match this GPS point to a listed locality. Choose your Bengaluru area manually to check delivery.",
          );
        }
      },
      (error) => {
        setLocationError(getLocationErrorMessage(error));
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 60000,
        timeout: 12000,
      },
    );
  };

  return {
    detectCurrentLocation,
    isLocating,
    location,
    locationError,
    locationSearch,
    setLocationSearch: (value) => {
      setLocationSearch(value);
      setLocationError("");
    },
    submitLocationSearch,
    suggestions,
  };
}
