# LOBO Marketplace Workspace

![Monorepo](https://img.shields.io/badge/Workspace-Monorepo-0A66C2?style=for-the-badge&logo=github&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

Local marketplace workspace with separate backend and frontend apps.

## Motto

Discover and book trusted local services in minutes.

## Project Summary

LOBO is a local-services marketplace that helps people discover and book cafes, salons, garages, workshops, tours, and restaurants. Users can browse visually with filters and maps, compare availability and ratings, and complete bookings quickly. Providers can onboard and list their services while customers manage their profiles and bookings in one place.

### Key Experiences

- Explore local services by category, location, and time
- Map-first discovery paired with compact result cards
- Optional AI assistance for comparisons and quick booking help
- Secure booking flow with confirmations and status tracking
- Provider onboarding and profile management

### Tech Stack

- Frontend: React + Vite, custom CSS, Leaflet maps
- Backend: Node.js + Express, MongoDB + Mongoose, JWT auth

## Apps in this Workspace

### 1) booking

Backend API and related marketplace + booking logic.

- Express server
- MongoDB models and controllers
- Auth, doctor, booking, schedule, and AI routes
- Includes its own Vite client scripts

### 2) frontend

Dedicated modern frontend application.

- React + Vite UI
- Custom CSS theme and layout system
- Route-level pages for local search, booking, profile, and assistant

## Folder Layout

```text
apoiment/
  booking/
    src/
      controllers/
      models/
      routes/
      services/
      middlewares/
      utils/
  frontend/
    src/
      components/
      pages/
      lib/
```

## Quick Start

### 1. Install dependencies

From the workspace root:

```bash
npm install
```

Install app dependencies:

```bash
cd booking
npm install
cd ../frontend
npm install
```

### 2. Configure environment for backend

Create `.env` inside `booking`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
GOOGLE_API_KEY=your_gemini_api_key
```

### 3. Run apps

Run backend app:

```bash
cd booking
npm run dev
```

Run booking client:

```bash
cd booking
npm run dev:client
```

Run dedicated frontend app:

```bash
cd frontend
npm run dev
```

## Build Commands

Booking app:

- `npm run build:client`
- `npm run preview:client`

Frontend app:

- `npm run build`
- `npm run preview`

## Notes

- Keep secrets in `.env` only.
- Start MongoDB before backend launch.
- Use each folder's own scripts while inside that folder.

## License

This workspace is currently unlicensed for public distribution.
