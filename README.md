# Local Food Ordering Demo

This responsive Swiggy food-ordering demo uses bundled Bengaluru restaurant, menu, and help data, including 20 additional restaurants and 44 new restaurant-specific dishes. It also includes Home Corner: 18 cuisine categories, 36 Bengaluru home kitchens across north, south, east, west, and central localities, distinct food photography, cuisine-specific provider pages, searchable Monday-to-Sunday menus, provider filters and comparison, plus daily, weekly, and monthly plans. Home Corner orders use the existing cart and demo checkout.

Home Corner supports manual locality selection and browser geolocation after the user explicitly selects **Detect my location**. Location is held in page memory, is not continuously tracked, and is not sent to a geocoding service. Provider coordinates are neighborhood-level estimates; delivery eligibility also checks each provider's configured service areas, radius, and delivery hours. Interactive map tiles are provided by OpenStreetMap, whose tile service receives requests for the displayed map area; map tiles require an internet connection.

The Veg Manchurian menu photo is by Fatimahope via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Veg_manchurian_Balls.jpg), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Its credit is also shown with the menu item.

Restaurant and food photos load from Swiggy and Unsplash image CDNs; the app does not call live restaurant APIs. Photos need an internet connection, and local illustrations appear if an image cannot load. Orders are for demonstration only; no payment or delivery request is sent.

## Requirements

- Node.js and npm
- A web browser

## Run locally

From the project directory:

```powershell
npm install
npm run dev
```

Open the local address printed by Parcel in the terminal. Keep the terminal open while using the app.

## Other commands

```powershell
npm test -- --runInBand
npm run build
```
