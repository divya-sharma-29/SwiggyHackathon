import { act, renderHook } from "@testing-library/react";
import useHomeTiffinLocation from "../hooks/useHomeTiffinLocation";
import { tiffinProviders } from "../data/homeTiffinData";
import {
  calculateHaversineDistanceKm,
  findNearestTiffinArea,
  getLocationAwareProviders,
  getProviderLocationDetails,
} from "../utils/homeTiffinLocation";

const originalGeolocation = Object.getOwnPropertyDescriptor(
  navigator,
  "geolocation",
);

afterEach(() => {
  if (originalGeolocation) {
    Object.defineProperty(navigator, "geolocation", originalGeolocation);
  } else {
    delete navigator.geolocation;
  }
});

test("Haversine distance returns kilometres for geographic coordinates", () => {
  expect(
    calculateHaversineDistanceKm(
      { latitude: 0, longitude: 0 },
      { latitude: 0, longitude: 1 },
    ),
  ).toBeCloseTo(111.195, 2);
  expect(findNearestTiffinArea(tiffinProviders[0])).toMatchObject({
    area: "Koramangala",
    city: "Bengaluru",
  });
});

test("provider delivery eligibility requires service-area coverage and radius", () => {
  const provider = tiffinProviders.find(({ id }) => id === "maa-ki-rasoi");
  const openDuringDeliveryHours = new Date("2026-12-18T10:00:00.000Z");
  const coveredLocation = {
    area: "HSR Layout",
    latitude: 12.9116,
    longitude: 77.6389,
  };
  const nearbyButUnservedLocation = {
    area: "MG Road",
    latitude: 12.9756,
    longitude: 77.605,
  };

  expect(
    getProviderLocationDetails(
      provider,
      coveredLocation,
      openDuringDeliveryHours,
    ).deliveryStatus,
  ).toBe("available");
  expect(
    getProviderLocationDetails(
      provider,
      nearbyButUnservedLocation,
      openDuringDeliveryHours,
    ).deliveryStatus,
  ).toBe("outside-range");
  expect(
    getProviderLocationDetails(
      provider,
      coveredLocation,
      new Date("2026-12-18T19:00:00.000Z"),
    ).deliveryStatus,
  ).toBe("unavailable");
});

test("providers serving the selected area are prioritized and sorted by distance", () => {
  const location = {
    area: "Koramangala",
    latitude: 12.9352,
    longitude: 77.6245,
  };
  const openDuringDeliveryHours = new Date("2026-12-18T10:00:00.000Z");
  const providers = getLocationAwareProviders(
    tiffinProviders,
    location,
    openDuringDeliveryHours,
  );
  const availableProviders = providers.filter(
    ({ deliveryStatus }) => deliveryStatus === "available",
  );

  expect(availableProviders.length).toBeGreaterThan(0);
  expect(availableProviders[0].distanceKm).toBeLessThanOrEqual(
    availableProviders[1].distanceKm,
  );
  expect(
    providers.findIndex(
      ({ deliveryStatus }) => deliveryStatus === "outside-range",
    ),
  ).toBeGreaterThan(availableProviders.length - 1);
});

test("manual location selection uses the supported locality suggestions", () => {
  const { result } = renderHook(() => useHomeTiffinLocation());

  act(() => result.current.setLocationSearch("HSR"));
  expect(result.current.suggestions.map(({ area }) => area)).toContain(
    "HSR Layout",
  );

  act(() => result.current.setLocationSearch("HSR Layout"));
  act(() =>
    result.current.submitLocationSearch({ preventDefault: jest.fn() }),
  );

  expect(result.current.location).toMatchObject({
    area: "HSR Layout",
    city: "Bengaluru",
    source: "manual",
    label: "HSR Layout, Bengaluru",
  });
});

test("GPS is requested only after explicit action and matches a Bengaluru locality", () => {
  const getCurrentPosition = jest.fn((onSuccess) =>
    onSuccess({
      coords: { latitude: 12.9116, longitude: 77.6389 },
    }),
  );
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition },
  });
  const { result } = renderHook(() => useHomeTiffinLocation());

  expect(getCurrentPosition).not.toHaveBeenCalled();
  act(() => result.current.detectCurrentLocation());

  expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  expect(result.current.location).toMatchObject({
    area: "HSR Layout",
    city: "Bengaluru",
    source: "gps",
  });
});

test("GPS permission errors leave manual locality selection available", () => {
  const getCurrentPosition = jest.fn((onSuccess, onError) =>
    onError({ code: 1 }),
  );
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition },
  });
  const { result } = renderHook(() => useHomeTiffinLocation());

  act(() => result.current.detectCurrentLocation());

  expect(result.current.location).toBeNull();
  expect(result.current.locationError).toMatch(/permission was denied/i);
  expect(result.current.isLocating).toBe(false);
});
