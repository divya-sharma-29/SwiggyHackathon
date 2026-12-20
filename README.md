# SwiggyHackathon

SwiggyHackathon is a responsive food-ordering and Home Corner prototype built for Bengaluru. It combines a Swiggy-style restaurant browsing experience with an independent home-tiffin marketplace, weekly menus, meal information, cart and plan flows, smart recommendations, and an initial FastAPI/SQLite backend.

This repository is a hackathon prototype. Some integrations are local demos or require external credentials/approval. The README identifies those boundaries clearly.

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-set-up)
- [Running the Application](#running-the-application)
- [Backend API](#backend-api)
- [Configuration](#configuration)
- [Testing](#testing)
- [Build and Deployment](#build-and-deployment)
- [Home Corner](#home-corner)
- [Smart Recommendations](#smart-recommendations)
- [Authentication and Prototype Backend](#authentication-and-prototype-backend)
- [Payments and Orders](#payments-and-orders)
- [Swiggy MCP](#swiggy-mcp)
- [Known Limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features

### General application

- Responsive Swiggy-style restaurant browsing and navigation
- Restaurant categories, listings, search and filter views
- Cart and demo checkout flows
- Local bundled restaurant/menu data
- Demo order confirmation

### Home Corner

- 18 cuisine categories
- 36 home-kitchen providers
- Monday-to-Sunday menus
- Manual Bengaluru locality selection and browser geolocation
- Location-aware provider discovery and delivery-range checks
- Provider detail pages, ratings, service areas and meal plans
- Breakfast, lunch and dinner availability
- Daily, weekly and monthly plan interfaces
- Affordable menu-dependent pricing
- Know Your Meal information popup
- Provider information and delivery details

### Smart recommendations

- Time-of-day meal context
- Daily-budget filtering
- Current-location context
- FastAPI/Pandas/scikit-learn content and context scoring
- Local fallback recommendations when the backend is unavailable
- Expandable “More” result list

### Prototype backend

- FastAPI recommendation service
- SQLite persistence
- Student/provider registration and login
- Password hashing
- Bearer-token authentication
- Role checks
- Menu/cart persistence and backend price recalculation
- Provider schedule and scheduled-order tables/routes
- Swiggy MCP/OAuth adapter routes

## Architecture

### Frontend

- React application bundled by Parcel
- React Router for navigation
- Redux Toolkit for the existing in-memory restaurant/cart state
- Static JavaScript/JSON data for restaurants and Home Corner menus
- Browser `localStorage`/`sessionStorage` used for selected demo profile and location state

### Backend

- FastAPI service in `backend/app.py`
- SQLite database in `backend/swiggy_smart.db`
- Pandas, NumPy and scikit-learn for recommendation processing
- Optional Official Swiggy MCP/OAuth adapter

The frontend and backend are separate processes during local development:

```text
Browser/Parcel frontend (:1234)
        |
        | HTTP
        v
FastAPI backend (:8000)
        |
        v
SQLite prototype database
```

The frontend also retains working local fallbacks for unavailable backend services.

## Technology Stack

### Frontend

- React
- React Router
- Redux Toolkit
- Parcel
- Jest and React Testing Library
- Lucide React
- Leaflet
- Tailwind CSS configuration/post-processing

### Backend

- Python 3
- FastAPI
- Uvicorn
- SQLite
- Pandas
- NumPy
- scikit-learn
- httpx
- python-dotenv
- MCP Python package
- pytest

## Repository Structure

```text
.
|-- src/
|   |-- App.js
|   |-- components/
|   |   |-- tiffin/
|   |   `-- ...
|   |-- context/
|   |-- data/
|   |-- hooks/
|   |-- pages/
|   |-- services/
|   |-- shimmers/
|   |-- store/
|   |-- utils/
|   `-- __tests__/
|-- backend/
|   |-- app.py
|   |-- requirements.txt
|   |-- swiggy_smart.db
|   `-- test_app.py
|-- .env.example
|-- package.json
|-- jest.config.js
`-- README.md
```

## Prerequisites

- Node.js and npm
- Python 3.10 or newer
- A modern browser
- Internet access for external image/map resources

## Local Setup

### 1. Clone

```bash
git clone https://github.com/divya-sharma-29/SwiggyHackathon.git
cd SwiggyHackathon
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Create a Python environment

Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
```

### 4. Configure environment variables

Copy `.env.example` to `.env`, then fill only optional integrations that you are authorized to use:

```text
SWIGGY_MCP_URL=
SWIGGY_OAUTH_REDIRECT_URI=
SWIGGY_FRONTEND_URL=
SWIGGY_OAUTH_CLIENT_NAME=
SWIGGY_MCP_ACCESS_TOKEN=
SWIGGY_OAUTH_CLIENT_ID=
APP_AUTH_SECRET=
```

Never commit real credentials or OAuth tokens.

## Running the Application

Start the frontend:

```bash
npm run dev
```

Parcel will print the local URL, normally `http://localhost:1234`.

Start the FastAPI backend in a second terminal:

```bash
npm run backend
```

or:

```bash
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Backend API documentation:

- Swagger UI: `http://127.0.0.1:8000/docs`
- OpenAPI JSON: `http://127.0.0.1:8000/openapi.json`
- Health: `http://127.0.0.1:8000/health`

The backend must be running for live recommendations and prototype authentication/cart APIs.

## Backend API

### Core

- `GET /health`

### Authentication

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /student/me`
- `GET /provider/me`

### Recommendations

- `POST /recommendations`

### Menus and carts

- `PUT /menu-items/{menu_item_id}`
- `GET /cart`
- `PUT /cart`

### Provider schedules

- `PUT /providers/{provider_id}/schedule`
- `GET /providers/{provider_id}/schedule`

### Scheduled orders

- `POST /scheduled-orders`
- `GET /students/{student_id}/scheduled-orders`
- `GET /providers/{provider_id}/scheduled-orders`

### Swiggy MCP

- `GET /swiggy/status`
- `GET /swiggy/oauth/start`
- `GET /swiggy/oauth/callback`
- `POST /swiggy/oauth/refresh`
- `GET /swiggy/health`
- `GET /swiggy/tools`
- `POST /swiggy/addresses`
- `POST /swiggy/restaurants`

Supported routes and schemas may depend on configured MCP credentials and currently available Swiggy MCP tools.

## Configuration

### Frontend origin

Local frontend and backend defaults are:

- Frontend: `http://localhost:1234`
- FastAPI: `http://127.0.0.1:8000`

Backend CORS must match deployed frontend origins.

### Authentication secret

Set `APP_AUTH_SECRET` in the backend environment for a non-default prototype signing secret. Do not rely on the built-in fallback outside local development.

### SQLite

`backend/swiggy_smart.db` is an initial prototype database. It should not be treated as production storage or deployed as the only persistence mechanism for multiple application instances.

## Testing

Run frontend tests:

```bash
npm test -- --runInBand
```

Run backend tests:

```bash
cd backend
python -m pytest -q
```

Run a production frontend build:

```bash
npm run build
```

Targeted test suites should be used while developing a specific feature; the full suite should be run before major merges/releases.

## Build and Deployment

Build the frontend:

```bash
npm run build
```

Parcel output is generated in `dist/`.

GitHub Pages/static hosting can serve the frontend build, but FastAPI, SQLite and OAuth features require a separately hosted/backend-capable environment. Static GitHub Pages hosting cannot execute FastAPI or MCP callback flows.

## Home Corner

Home Corner is accessible at `/home-tiffin`.

Main behaviors:

- Search or filter home kitchens
- Select a Bengaluru delivery area
- Open cuisine-specific provider lists
- View menus and plans
- Open meal details
- Add Home Corner plans to the existing cart
- Complete the current demo checkout flow

Provider coordinates and static menu/catalogue values are prototype data and may require provider confirmation.

## Smart Recommendations

The recommendation service accepts menu items and context such as budget, cuisine, location and meal period.

The frontend:

- Uses the live FastAPI endpoint when available
- Provides local affordable picks when the backend is unavailable
- Uses time-of-day meal context
- Offers expandable result counts for higher budgets

Recommendations are not real customer-history personalization unless actual order/preferences data is provided.

## Authentication and Prototype Backend

The backend includes initial student/provider roles, password hashing and bearer tokens. This is not production-ready authentication:

- Use a strong `APP_AUTH_SECRET`
- Add secure token expiry/refresh/revocation policy
- Add password-reset and account verification
- Add HTTPS and secure storage
- Add server-side session/rate-limit protections
- Replace signed self-contained prototype tokens with a production auth system if required

The existing frontend sign-in/profile remains a separate demo profile and is not yet fully connected to backend authentication.

## Payments and Orders

The current checkout is a clearly labelled demo:

- No real payment is collected
- No real restaurant/provider order is sent
- The existing Thank You page is a demo confirmation

The backend contains scheduled-order and status-history prototype structures, but the complete provider dashboard, payment, lifecycle, checkout and order-creation experience is not fully production-integrated.

No real Swiggy delivery partner assignment is represented.

## Swiggy MCP

The repository includes an optional Swiggy MCP/OAuth backend adapter.

Live use requires:

- Authorized Swiggy MCP developer access
- Valid OAuth/client configuration
- A usable MCP transport and supported tool schemas
- User/provider credentials and allowed operations

Do not place access tokens in frontend code or commit secrets.

The MCP integration should remain separate from Home Corner's independent provider marketplace.

## Known Limitations

- Frontend restaurant and Home Corner records are largely bundled/static
- No complete persistent provider/meal CRUD dashboard
- No complete frontend/backend authentication integration
- Existing cart is primarily in-memory Redux; backend cart APIs are separate initial prototypes
- No real payment gateway
- No complete checkout-to-database order pipeline
- No complete provider Upcoming Orders dashboard
- No complete order-status workflow UI/provider authorization enforcement
- Provider verification/licensing and food-safety fields require provider/admin data
- Nutrition/provider values must be reviewed and provider-confirmed
- SQLite is prototype-only
- Live MCP availability depends on external credentials, approval and supported tools
- Browser maps/images depend on external services/network access

## Troubleshooting

### Recommendation fallback is displayed

Start the backend:

```bash
npm run backend
```

Confirm:

```text
http://127.0.0.1:8000/health
```

### CORS errors

Ensure backend CORS origins include the actual Parcel frontend URL and port.

### Frontend starts but backend features fail

Confirm Python dependencies are installed:

```bash
python -m pip install -r backend/requirements.txt
```

### MCP unavailable

Check `.env`/environment variables and backend logs. Missing credentials or unsupported MCP tools may require external Swiggy developer access.

### Tests fail in Jest

Run the targeted suite or full suite and inspect browser-only APIs such as `fetch`, geolocation and session storage used in jsdom tests.

## Contributing

1. Create a branch from `main`.
2. Keep frontend, backend and static data changes scoped.
3. Add/update tests with feature changes.
4. Do not commit secrets or real OAuth tokens.
5. Run frontend tests/build and backend tests before opening a pull request.
6. Clearly document demo versus live integrations.

## License

No repository license is currently declared. Add an appropriate license file before redistribution or public reuse.
