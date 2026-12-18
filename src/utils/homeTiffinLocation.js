import { homeTiffinLocations } from "../data/homeTiffinData";

const EARTH_RADIUS_KM = 6371.0088;

export const providerDeliveryStatusLabels = {
  available: "Within Delivery Range",
  unavailable: "Currently Unavailable",
  "outside-range": "Outside Delivery Range",
  "location-required": "Set your location",
};

const isValidCoordinate = ({ latitude, longitude } = {}) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180;

const toRadians = (degrees) => (degrees * Math.PI) / 180;

export const calculateHaversineDistanceKm = (first, second) => {
  if (!isValidCoordinate(first) || !isValidCoordinate(second)) {
    throw new TypeError("Both locations must have valid latitude and longitude.");
  }

  const latitudeDifference = toRadians(second.latitude - first.latitude);
  const longitudeDifference = toRadians(second.longitude - first.longitude);
  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    2 *
    EARTH_RADIUS_KM *
    Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
};

export const findNearestTiffinArea = (coordinate) => {
  const nearest = homeTiffinLocations
    .map((area) => ({
      ...area,
      distanceKm: calculateHaversineDistanceKm(coordinate, area),
    }))
    .sort((first, second) => first.distanceKm - second.distanceKm)[0];

  return nearest;
};

export const isProviderCurrentlyOpen = (date = new Date()) => {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(date),
  );

  return hour >= 7 && hour < 22;
};

export const getProviderLocationDetails = (
  provider,
  location,
  date = new Date(),
) => {
  if (!location) {
    return {
      distanceKm: null,
      deliveryStatus: "location-required",
    };
  }

  const distanceKm = calculateHaversineDistanceKm(provider, location);
  const servesArea =
    Boolean(location.area) &&
    provider.serviceableAreas.includes(location.area);
  const isWithinDeliveryRadius = distanceKm <= provider.deliveryRadiusKm;

  if (!servesArea || !isWithinDeliveryRadius) {
    return { distanceKm, deliveryStatus: "outside-range" };
  }

  return {
    distanceKm,
    deliveryStatus: isProviderCurrentlyOpen(date) ? "available" : "unavailable",
  };
};

const deliveryStatusOrder = {
  available: 0,
  unavailable: 1,
  "outside-range": 2,
  "location-required": 3,
};

export const getLocationAwareProviders = (
  providers,
  location,
  date = new Date(),
) => {
  const decorated = providers.map((provider) => ({
    ...provider,
    ...getProviderLocationDetails(provider, location, date),
  }));

  if (!location) return decorated;

  return decorated.sort((first, second) => {
    const statusDifference =
      deliveryStatusOrder[first.deliveryStatus] -
      deliveryStatusOrder[second.deliveryStatus];
    if (statusDifference !== 0) return statusDifference;

    return (
      first.distanceKm - second.distanceKm ||
      first.name.localeCompare(second.name)
    );
  });
};
