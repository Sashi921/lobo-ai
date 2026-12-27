# Appointment Booking System

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

An appointment booking platform where patients can search doctors, book slots, and manage appointments.

## Features

- Authentication and protected routes
- Doctor listing and profile flow
- Schedule and time-slot management
- Booking and booking lookup
- AI assistant endpoint integration

## Tech Stack

- Backend: Node.js, Express, MongoDB (Mongoose)
- Frontend: React, Vite
- Utilities: Helmet, CORS, Morgan, Rate Limiting, Cookie Parser

## Project Structure

```text
booking/
	src/
		controllers/
		models/
		routes/
		middlewares/
		services/
		utils/
	scripts/
	public/
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

Create a `.env` file in the `booking` folder with your values:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
GOOGLE_API_KEY=your_gemini_api_key
```

### 3. Run backend API

```bash
npm run dev
```

### 4. Run frontend (Vite)

```bash
npm run dev:client
```

## Available Scripts

- `npm run dev` - Start backend server with nodemon
- `npm run dev:client` - Start frontend dev server
- `npm run build:client` - Build frontend for production
- `npm run preview:client` - Preview production frontend build
- `npm run check:llm` - Check AI integration script

## API Modules

- Auth routes
- Doctor routes
- Booking routes
- Schedule routes
- AI routes

## Notes

- Keep your `.env` private and never commit secrets.
- Make sure MongoDB is reachable before starting the backend.

## License

This project is currently unlicensed for public distribution.
