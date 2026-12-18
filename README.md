# Local Food Ordering Demo

This responsive Swiggy food-ordering demo uses bundled Bengaluru restaurant, menu, and help data, including 20 additional restaurants and 44 new restaurant-specific dishes. It also includes Home Tiffin: 12 cuisine categories, 24 Bengaluru home kitchens, searchable Monday-to-Sunday menus, provider filters and comparison, plus daily, weekly, and monthly plans. Tiffin orders use the existing cart and demo checkout. Restaurant and food photos load from Swiggy and Unsplash image CDNs; the app does not call live APIs. Photos need an internet connection, and local illustrations appear if an image cannot load. Orders are for demonstration only; no payment or delivery request is sent.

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
